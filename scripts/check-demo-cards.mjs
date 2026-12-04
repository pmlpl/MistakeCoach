import { demoCards } from '../frontend/src/store/demoCards.js'

const req = [
  'id',
  'subject',
  'grade_band',
  'knowledge_points',
  'question',
  'student_wrong_answer',
  'wrong_reason',
  'correct_solution',
  'final_answer',
  'variant_question',
  'variant_answer',
  'chat_summary',
]
const bad = []
for (const c of demoCards) {
  for (const k of req) if (c[k] === undefined || c[k] === null || c[k] === '') bad.push(`${c.id} 缺 ${k}`)
  if (!c.wrong_reason?.category) bad.push(`${c.id} 缺 wrong_reason.category`)
  if (!Array.isArray(c.correct_solution) || c.correct_solution.length < 2) bad.push(`${c.id} correct_solution 步骤不足`)
  const fields = [c.question, c.final_answer, c.variant_question, c.variant_answer, ...(c.correct_solution || [])]
  for (const f of fields) {
    const s = String(f)
    // 数「裸 $」的个数（前面不是反斜杠的 $）——KaTeX 行内定界符须成对
    let n = 0
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '$' && s[i - 1] !== '\\') n++
    }
    if (n % 2) bad.push(`${c.id} $ 不成对: ${s.slice(0, 30)}`)
  }
}
const ids = new Set(demoCards.map((c) => c.id))
if (ids.size !== demoCards.length) bad.push('id 有重复')

console.log('演示卡数量:', demoCards.length)
const subjects = {}
demoCards.forEach((c) => (subjects[c.subject] = (subjects[c.subject] || 0) + 1))
console.log('学科分布:', JSON.stringify(subjects))
const cats = {}
demoCards.forEach((c) => (cats[c.wrong_reason.category] = (cats[c.wrong_reason.category] || 0) + 1))
console.log('错因分布:', JSON.stringify(cats))
const kps = new Set(demoCards.flatMap((c) => c.knowledge_points))
console.log('知识点种类:', kps.size)
console.log(bad.length ? '❌ 问题:\n' + bad.join('\n') : '✅ 字段完整、公式定界符成对、id 唯一')
