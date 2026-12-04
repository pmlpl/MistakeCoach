import { getKeys, modelConfig } from './store/keys'
import { accessToken } from './store/auth'
import { demoCards } from './store/demoCards'

/** 错题本 localStorage 读：JSON.parse 损坏不白屏——清掉坏数据并回空数组，
 *  让用户至少能打开错题本重新存卡。所有读 mc_cards 的地方都走这里 */
const CARDS_KEY = 'mc_cards'
// 演示播种标记：只在「从没存过任何卡」时灌一次示例卡。清空错题本只删 mc_cards、
// 保留 mc_seeded，这样用户清空后不会一刷新示例卡又回来。
const SEEDED_KEY = 'mc_seeded'
export function loadCards() {
  try {
    const raw = localStorage.getItem(CARDS_KEY)
    if (raw) {
      const cards = JSON.parse(raw)
      return Array.isArray(cards) ? cards : []
    }
  } catch {
    // JSON 损坏（浏览器突然崩、手机断电刚好在写）：清掉让应用能自救
    localStorage.removeItem(CARDS_KEY)
    return []
  }
  // 从没存过卡（线上首次打开是空的）→ 灌入一批演示卡，让访客立刻看到牌堆长什么样
  if (!localStorage.getItem(SEEDED_KEY)) {
    localStorage.setItem(SEEDED_KEY, '1')
    try {
      localStorage.setItem(CARDS_KEY, JSON.stringify(demoCards))
    } catch {
      // 存储满/隐私模式等极端情况：不阻塞，返回内存里的演示卡供本次浏览
    }
    return [...demoCards]
  }
  return []
}

/** 统一请求封装：非 2xx 时把后端 detail 变成可读错误抛出 */
async function request(path, options) {
  const res = await fetch(path, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = typeof data.detail === 'string' ? data.detail : `请求失败（${res.status}）`
    throw new Error(msg)
  }
  return data
}

/** 访客自带 Key：随请求头发送（纯 BYOK——服务端不内置任何 Key，见文档 3.6）。
 *  X-Zhipu-Key / X-Deepseek-Key 作为旧供应商头的兜底，显式配置走 X-Recognize-* / X-Chat-Key */
function authHeaders() {
  const { zhipu = '', deepseek = '' } = getKeys()
  const h = {}
  if (zhipu) h['X-Zhipu-Key'] = zhipu
  if (deepseek) h['X-Deepseek-Key'] = deepseek
  return h
}

/** 识别模型请求头（拍题读题，需支持看图的模型） */
function recognizeHeaders() {
  const cfg = modelConfig('recognize')
  return {
    ...authHeaders(),
    'X-Recognize-Provider': cfg.provider,
    'X-Recognize-Model': cfg.model,
    'X-Recognize-Base': cfg.baseUrl,
    'X-Recognize-Key': cfg.key,
  }
}

/** 对话模型请求头 + 请求体片段（对话与笔记共用） */
function chatRequestBits() {
  const cfg = modelConfig('chat')
  return {
    headers: { ...authHeaders(), 'X-Chat-Key': cfg.key },
    chat: { provider: cfg.provider, model: cfg.model, base_url: cfg.baseUrl },
  }
}

/** POST /api/recognize：multipart 图片 -> 识别 JSON */
export function recognizeImage(file) {
  const fd = new FormData()
  fd.append('image', file)
  return request('/api/recognize', { method: 'POST', body: fd, headers: recognizeHeaders() })
}

/** POST /api/note：对话记录 -> 错题卡 JSON（6.3） */
export function noteGenerate(questionText, studentWork, transcript) {
  const bits = chatRequestBits()
  return request('/api/note', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...bits.headers },
    body: JSON.stringify({
      question_text: questionText,
      student_work: studentWork,
      transcript,
      chat: bits.chat,
    }),
  })
}

/** 云端同步错题卡（6.4，登录用户）：本地全量上传 upsert，返回云端全量。
 *  合并语义：调用方只把「云端有而本地没有」的卡并入本地；本地删除不传播（防误删） */
export async function syncCards(localCards) {
  const token = await accessToken()
  if (!token) throw new Error('请先登录')
  const res = await fetch('/api/cards/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ cards: localCards }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = typeof data.detail === 'string' ? data.detail : `请求失败（${res.status}）`
    throw new Error(msg)
  }
  return data.cards || []
}

/** POST /api/chat：SSE 流式对话（6.2）。onDelta 逐字回调；onState 收回复末尾的状态事件。
 *  45 秒无任何数据（含流中断）→ 主动 abort 并抛可读错误，避免空气泡卡死 */
export async function chatStream(payload, onDelta, onState) {
  const controller = new AbortController()
  let timer
  const resetTimer = () => {
    clearTimeout(timer)
    timer = setTimeout(() => controller.abort(), 45000)
  }
  resetTimer()
  try {
    const bits = chatRequestBits()
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...bits.headers },
      body: JSON.stringify({ chat: bits.chat, ...payload }),
      signal: controller.signal,
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      const msg = typeof data.detail === 'string' ? data.detail : `请求失败（${res.status}）`
      throw new Error(msg)
    }
    // 手动逐行解析 SSE：按 \n\n 分帧、data: 前缀
    const handleFrame = (frame) => {
      for (const line of frame.split('\n')) {
        if (!line.startsWith('data:')) continue
        const data = line.slice(5).trim()
        if (!data || data === '[DONE]') continue
        let obj
        try {
          obj = JSON.parse(data)
        } catch {
          continue // 跳过无法解析的帧
        }
        if (obj.error) throw new Error(obj.error) // 后端显式错误（如空回复）
        if (obj.delta) onDelta(obj.delta)
        if (obj.state) onState(obj.state)
      }
    }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''
    let gotData = false
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      gotData = true
      resetTimer() // 有数据就重置无响应计时（覆盖流中途卡死）
      buf += decoder.decode(value, { stream: true })
      let i
      while ((i = buf.indexOf('\n\n')) !== -1) {
        handleFrame(buf.slice(0, i))
        buf = buf.slice(i + 2)
      }
    }
    if (buf) handleFrame(buf) // 兜底：流末尾缺 \n\n 的残帧
    if (!gotData) throw new Error('教练没有回应，请再试一次')
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('教练思考超时了，请再试一次')
    throw e
  } finally {
    clearTimeout(timer)
  }
}
