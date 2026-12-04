// 演示卡牌（demo seed）：线上首次打开错题本时若为空，灌入一批示例卡，
// 让访客立刻看到「牌堆 / 卡片浮层 / 长图卡」长什么样，而不是一张白板。
// 这些卡结构与 AI 生成的真实错题卡完全一致（见 backend/prompts/note.txt 的 JSON Schema），
// 公式用 $...$ / $$...$$ LaTeX，由 renderMixed 走 KaTeX 渲染。
// 每张带 isDemo: true + 固定 id 前缀 demo_，方便「清空」时一并识别与清理。

// 取「今天往前推 n 天」的 ISO 日期（只到日，展示用 created_at.slice(0,10)）
function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} 20:${p((n * 7) % 60)}:00`
}

export const demoCards = [
  {
    id: 'demo_math_01',
    isDemo: true,
    subject: '数学',
    grade_band: '初中',
    knowledge_points: ['一元二次方程', '判别式'],
    question:
      '已知关于 $x$ 的方程 $x^2 - 2mx + m^2 - 1 = 0$ 有两个不相等的实数根，求 $m$ 的取值范围。',
    student_wrong_answer:
      '判别式 $\\Delta = (-2m)^2 - 4(m^2 - 1) = 4m^2 - 4m^2 + 4 = 4$，因为 $\\Delta = 4 > 0$ 恒成立，所以 $m$ 取任意实数。',
    wrong_reason: {
      category: '计算失误',
      analysis:
        '学生把判别式算成了「$-4 \\times (m^2-1)$」时漏掉了负号与括号的分配，得出 $\\Delta$ 是与 $m$ 无关的常数。其实 $\\Delta = 4$ 固定大于 0 本该立刻警觉：这道题若真与 $m$ 无关，就不该问「求范围」。计算完没有回头检验「结果是否合理」。',
    },
    correct_solution: [
      '写出判别式：$\\Delta = b^2 - 4ac = (-2m)^2 - 4 \\cdot 1 \\cdot (m^2 - 1)$。',
      '展开时注意符号：$\\Delta = 4m^2 - 4(m^2 - 1) = 4m^2 - 4m^2 + 4 = 4$。',
      '验算：$\\Delta = 4$ 确实恒大于 0，与 $m$ 无关。',
      '两个不相等实根要求 $\\Delta > 0$，此处恒成立，故 $m$ 为任意实数。',
    ],
    final_answer: '$m$ 取任意实数（$\\Delta = 4 > 0$ 恒成立）。',
    variant_question:
      '关于 $x$ 的方程 $x^2 - 2mx + m^2 = 0$ 有两个不相等的实数根，求 $m$ 的取值范围。',
    variant_answer:
      '$\\Delta = 4m^2 - 4m^2 = 0$ 恒等于 0，方程恒有两个相等的实根，故不存在使两根不相等的 $m$，取值范围为空集。这说明「配方成完全平方」的方程判别式为 0。',
    insight_quote: '哦……算出来跟 $m$ 没关系，那题目干嘛还问范围，肯定是算错了。',
    chat_summary:
      '从判别式公式出发，发现学生展开 $-4(m^2-1)$ 时漏了分配，重算得 $\\Delta=4$。引导学生意识到「结果与参数无关」本身就是检查信号。',
  },
  {
    id: 'demo_math_02',
    isDemo: true,
    subject: '数学',
    grade_band: '初中',
    knowledge_points: ['全等三角形', '辅助线'],
    question:
      '如图，在 $\\triangle ABC$ 中，$AB = AC$，$D$ 为 $BC$ 中点，$DE \\perp AB$ 于 $E$，$DF \\perp AC$ 于 $F$。求证：$DE = DF$。',
    student_wrong_answer:
      '连接 $AD$，因为 $AB=AC$、$D$ 是中点，所以 $\\triangle ABD \\cong \\triangle ACD$，所以 $DE = DF$。',
    wrong_reason: {
      category: '方法缺失',
      analysis:
        '学生知道要连 $AD$ 用等腰「三线合一」，但由全等直接跳到 $DE=DF$，中间缺了关键一步：全等只给了对应线段相等，$DE$、$DF$ 并不是那对全等三角形的对应边。需要再证 $\\triangle BDE \\cong \\triangle CDF$ 才能得到 $DE=DF$。属于「知道思路但论证链条跳步」。',
    },
    correct_solution: [
      '连接 $AD$。由 $AB=AC$、$D$ 为 $BC$ 中点，得 $AD$ 是等腰三角形底边上的中线，也是角平分线和高（三线合一）。',
      '在 $\\triangle BDE$ 和 $\\triangle CDF$ 中：$\\angle EBD = \\angle FCD$（等边对等角）。',
      '$BD = CD$（$D$ 为中点），$\\angle DEB = \\angle DFC = 90^\\circ$。',
      '由 AAS 得 $\\triangle BDE \\cong \\triangle CDF$，故对应边 $DE = DF$。',
    ],
    final_answer: '$DE = DF$（通过 $\\triangle BDE \\cong \\triangle CDF$ 证得）。',
    variant_question:
      '在 $\\triangle ABC$ 中，$AB=AC$，$D$ 为 $BC$ 上一点，$DE\\perp AB$、$DF\\perp AC$，垂足为 $E$、$F$。若 $DE=DF$，求证 $D$ 为 $BC$ 中点。',
    variant_answer:
      '由 $DE=DF$、$DE\\perp AB$、$DF\\perp AC$ 知 $D$ 到 $\\angle A$ 两边距离相等，故 $AD$ 平分 $\\angle BAC$。又 $AB=AC$，等腰三角形顶角平分线也是底边中线，故 $D$ 为 $BC$ 中点（逆用三线合一）。',
    insight_quote: '原来全等证完还要再接一层，$DE$、$DF$ 根本不是刚才那对三角形的边。',
    chat_summary:
      '先肯定连 $AD$ 的方向正确，再指出「对应边」的缺口，引导学生补证第二对三角形全等，把跳步的论证链补完整。',
  },
  {
    id: 'demo_math_03',
    isDemo: true,
    subject: '数学',
    grade_band: '高中',
    knowledge_points: ['函数单调性', '导数应用'],
    question:
      '已知函数 $f(x) = x^3 - 3ax + 1$，若 $f(x)$ 在区间 $(0, 1)$ 上单调递减，求实数 $a$ 的取值范围。',
    student_wrong_answer:
      '$f\'(x) = 3x^2 - 3a$，单调递减则 $f\'(x) < 0$，即 $3x^2 < 3a$，$x^2 < a$。在 $(0,1)$ 上 $x^2$ 最大趋近 1，所以 $a > 1$。',
    wrong_reason: {
      category: '审题偏差',
      analysis:
        '学生写对了 $f\'(x)=3x^2-3a$，但在「区间上单调递减」转化成 $f\'(x)<0$ 时，忽略了「区间内任意的 $x$ 都要满足」这一全称量词，只抓了最大值。单调递减要求 $f\'(x) \\le 0$ 在整个区间恒成立（端点可取等），应为 $a \\ge$ 区间上 $x^2$ 的上确界。属于对「恒成立」条件的理解偏差。',
    },
    correct_solution: [
      '求导：$f\'(x) = 3x^2 - 3a$。',
      '$f(x)$ 在 $(0,1)$ 递减 $\\iff$ $f\'(x) \\le 0$ 在 $(0,1)$ 上恒成立。',
      '即 $3x^2 - 3a \\le 0 \\Rightarrow a \\ge x^2$ 对任意 $x \\in (0,1)$ 成立。',
      '$x^2$ 在 $(0,1)$ 上的上确界为 $1$（取不到），故需 $a \\ge 1$。',
    ],
    final_answer: '$a \\ge 1$。',
    variant_question:
      '函数 $f(x) = x^3 - 3ax + 1$ 在区间 $(0, 1)$ 上单调递增，求 $a$ 的取值范围。',
    variant_answer:
      '需 $f\'(x)=3x^2-3a \\ge 0$ 在 $(0,1)$ 恒成立，即 $a \\le x^2$ 恒成立，$a \\le$ 下确界 $0$，故 $a \\le 0$。',
    insight_quote: '递减是「整段都减」，不是只看最大的那个点，得让所有 $x$ 都满足。',
    chat_summary:
      '从 $f\'(x)<0$ 入手，点出「区间上恒成立」的全称量词，区分「取等」与「不取等」，把端点边界讨论清楚。',
  },
  {
    id: 'demo_physics_01',
    isDemo: true,
    subject: '物理',
    grade_band: '高中',
    knowledge_points: ['牛顿第二定律', '受力分析'],
    question:
      '质量 $m = 2\\,\\mathrm{kg}$ 的物体放在水平地面上，受水平拉力 $F = 10\\,\\mathrm{N}$ 作用做匀加速直线运动，物体与地面间动摩擦因数 $\\mu = 0.3$，重力加速度 $g = 10\\,\\mathrm{m/s^2}$。求物体的加速度。',
    student_wrong_answer:
      '由牛顿第二定律 $F = ma$，得 $a = F/m = 10 / 2 = 5\\,\\mathrm{m/s^2}$。',
    wrong_reason: {
      category: '概念不清',
      analysis:
        '学生把合力 $F_{net}$ 当成了拉力 $F$，直接用 $F=ma$。水平方向还有摩擦力 $f = \\mu m g$ 与拉力反向，必须先求合力。属于「对 $F=ma$ 中 $F$ 指合力」这一概念理解不到位。',
    },
    correct_solution: [
      '竖直方向平衡：$N = mg = 2 \\times 10 = 20\\,\\mathrm{N}$。',
      '滑动摩擦力：$f = \\mu N = 0.3 \\times 20 = 6\\,\\mathrm{N}$，方向与运动方向相反。',
      '水平方向合力：$F_{net} = F - f = 10 - 6 = 4\\,\\mathrm{N}$。',
      '由牛顿第二定律：$a = F_{net}/m = 4 / 2 = 2\\,\\mathrm{m/s^2}$。',
    ],
    final_answer: '$a = 2\\,\\mathrm{m/s^2}$。',
    variant_question:
      '同一物体改用与水平方向成 $37^\\circ$ 角斜向上的拉力 $F=10\\,\\mathrm{N}$ 拉动，$\\mu=0.3$，求加速度（$\\sin 37^\\circ=0.6$，$\\cos 37^\\circ=0.8$）。',
    variant_answer:
      '水平分力 $F\\cos 37^\\circ=8\\,\\mathrm{N}$，竖直分力 $F\\sin 37^\\circ=6\\,\\mathrm{N}$，支持力 $N=mg-F\\sin 37^\\circ=20-6=14\\,\\mathrm{N}$，摩擦力 $f=\\mu N=0.3\\times14=4.2\\,\\mathrm{N}$，合力 $8-4.2=3.8\\,\\mathrm{N}$，$a=3.8/2=1.9\\,\\mathrm{m/s^2}$。注意斜拉会减小正压力从而减小摩擦。',
    insight_quote: '拉力不等于合力，摩擦力一直在拖后腿，得先减掉它。',
    chat_summary:
      '先让学生画出受力示意图，识别漏掉的摩擦力，再强调 $F=ma$ 里的 $F$ 是合力，最后顺带提斜拉改变正压力的细节。',
  },
  {
    id: 'demo_physics_02',
    isDemo: true,
    subject: '物理',
    grade_band: '初中',
    knowledge_points: ['浮力', '阿基米德原理'],
    question:
      '一实心铁块体积 $V = 100\\,\\mathrm{cm^3}$，完全浸没在水中，求它受到的浮力。（$\\rho_{水} = 1.0 \\times 10^3\\,\\mathrm{kg/m^3}$，$g = 10\\,\\mathrm{N/kg}$）',
    student_wrong_answer:
      '浮力 $F_{浮} = G = mg = \\rho_{铁} V g$，铁的密度约 $7.9\\times10^3$，所以浮力等于铁块重力。',
    wrong_reason: {
      category: '概念不清',
      analysis:
        '学生把「浮力」与「重力」混为一谈，认为浸没物体受到的浮力等于它自身的重力。实际上浮力由排开液体的重量决定（阿基米德原理），与物体自身密度无关；只有漂浮/悬浮时浮力才等于重力。属于对浮力产生原因的概念性误解。',
    },
    correct_solution: [
      '浸没时排开水的体积等于物体体积：$V_{排} = V = 100\\,\\mathrm{cm^3} = 1 \\times 10^{-4}\\,\\mathrm{m^3}$。',
      '由阿基米德原理：$F_{浮} = \\rho_{水} g V_{排}$。',
      '代入：$F_{浮} = 1.0\\times10^3 \\times 10 \\times 1\\times10^{-4} = 1\\,\\mathrm{N}$。',
      '对比：铁块重力远大于 1 N，所以铁块在水中会下沉，浮力并不等于重力。',
    ],
    final_answer: '$F_{浮} = 1\\,\\mathrm{N}$。',
    variant_question:
      '将该铁块改为漂浮在水银面上（$\\rho_{水银} = 13.6\\times10^3\\,\\mathrm{kg/m^3}$），求铁块排开水银的体积。',
    variant_answer:
      '漂浮时 $F_{浮}=G$，即 $\\rho_{水银} g V_{排} = \\rho_{铁} V g$，得 $V_{排} = \\frac{\\rho_{铁}}{\\rho_{水银}} V = \\frac{7.9}{13.6}\\times100 \\approx 58\\,\\mathrm{cm^3}$，铁块约有 58% 浸入水银。',
    insight_quote: '浮力看的是排开多少水，不是铁块自己多重，漂浮时才相等。',
    chat_summary:
      '用「浮力从哪来」切入，区分「浮力=排开液重」与「漂浮时浮力=重力」两种情形，帮学生建立阿基米德原理的正确图景。',
  },
  {
    id: 'demo_chem_01',
    isDemo: true,
    subject: '化学',
    grade_band: '初中',
    knowledge_points: ['化学方程式配平', '质量守恒'],
    question: '配平下列化学方程式：$\\mathrm{Al} + \\mathrm{O_2} \\xrightarrow{点燃} \\mathrm{Al_2O_3}$。',
    student_wrong_answer: '$\\mathrm{Al} + \\mathrm{O_2} \\rightarrow \\mathrm{Al_2O_3}$，直接就这么写了，没配平。',
    wrong_reason: {
      category: '方法缺失',
      analysis:
        '学生没有执行配平步骤，直接照抄反应物与生成物。配平要保证反应前后各原子个数相等（质量守恒）。这里左边 2 个 O、右边 3 个 O，Al 也不平衡，属于「不会用最小公倍数法系统配平」。',
    },
    correct_solution: [
      '观察氧原子：左边 $\\mathrm{O_2}$ 是 2 个，右边 $\\mathrm{Al_2O_3}$ 是 3 个，最小公倍数为 6。',
      '为使两边各 6 个 O：$\\mathrm{O_2}$ 前配 3，$\\mathrm{Al_2O_3}$ 前配 2。',
      '此时右边 Al 共 $2 \\times 2 = 4$ 个，故左边 $\\mathrm{Al}$ 前配 4。',
      '得 $4\\mathrm{Al} + 3\\mathrm{O_2} \\xrightarrow{点燃} 2\\mathrm{Al_2O_3}$，核对 Al、O 个数左右相等，配平完成。',
    ],
    final_answer: '$4\\mathrm{Al} + 3\\mathrm{O_2} \\xrightarrow{点燃} 2\\mathrm{Al_2O_3}$。',
    variant_question: '配平：$\\mathrm{C_2H_2} + \\mathrm{O_2} \\xrightarrow{点燃} \\mathrm{CO_2} + \\mathrm{H_2O}$。',
    variant_answer:
      '先配 C：$\\mathrm{CO_2}$ 前配 2；再配 H：$\\mathrm{H_2O}$ 前配 1→实际 $\\mathrm{C_2H_2}$ 有 2 个 H，水前配 1。右边 O 共 $2\\times2+1=5$，故 $\\mathrm{O_2}$ 前配 $5/2$，全式乘 2 得 $2\\mathrm{C_2H_2} + 5\\mathrm{O_2} \\rightarrow 4\\mathrm{CO_2} + 2\\mathrm{H_2O}$。',
    insight_quote: '配平就是让两边的原子个数对上，先找氧这种奇偶差最大的。',
    chat_summary:
      '用最小公倍数法逐步配平铝的燃烧，强调质量守恒本质，再布置乙炔燃烧作迁移练习。',
  },
  {
    id: 'demo_chem_02',
    isDemo: true,
    subject: '化学',
    grade_band: '高中',
    knowledge_points: ['氧化还原反应', '电子转移'],
    question:
      '反应 $\\mathrm{MnO_2} + 4\\mathrm{HCl(浓)} \\xrightarrow{\\Delta} \\mathrm{MnCl_2} + \\mathrm{Cl_2}\\uparrow + 2\\mathrm{H_2O}$ 中，被氧化的元素是（ ）\nA. Mn  B. O  C. Cl  D. H',
    student_wrong_answer: '选 A，因为 $\\mathrm{Mn}$ 的化合价从 $+4$ 变到了 $+2$。',
    wrong_reason: {
      category: '审题偏差',
      analysis:
        '学生看到 Mn 化合价降低就选了，但题目问的是「被氧化」的元素。化合价升高、失去电子的才是被氧化；Mn 从 +4 降到 +2 是被还原。Cl 从 -1 升到 0（生成 $\\mathrm{Cl_2}$）才是被氧化。属于把「氧化/还原」与「化合价升/降」的对应关系记反。',
    },
    correct_solution: [
      '标化合价：$\\mathrm{Mn}$ 从 $+4$（$\\mathrm{MnO_2}$）降到 $+2$（$\\mathrm{MnCl_2}$），被还原。',
      '$\\mathrm{Cl}$ 从 $-1$（$\\mathrm{HCl}$）升到 $0$（$\\mathrm{Cl_2}$），失去电子，被氧化。',
      '口诀「升失氧、降得还」：化合价升高、失电子、被氧化是同一件事。',
      '故被氧化的元素是 Cl，选 C。（注：4 个 HCl 中只有 2 个被氧化，另 2 个起酸的作用，这是易混的细节。）',
    ],
    final_answer: 'C（Cl 元素被氧化）。',
    variant_question:
      '在反应 $\\mathrm{2Na_2O_2} + 2\\mathrm{H_2O} = 4\\mathrm{NaOH} + \\mathrm{O_2}\\uparrow$ 中，氧化剂与还原剂分别是同一种物质吗？说明理由。',
    variant_answer:
      '是，$\\mathrm{Na_2O_2}$ 既是氧化剂又是还原剂（歧化反应）。$\\mathrm{O}$ 在 $\\mathrm{Na_2O_2}$ 中为 $-1$ 价，反应后一部分升到 $0$（$\\mathrm{O_2}$，被氧化），一部分降到 $-2$（$\\mathrm{NaOH}$，被还原），电子转移发生在同种元素的不同原子间。',
    insight_quote: '「升失氧」——升价、失电子、被氧化是一回事，我把还原记成被氧化了。',
    chat_summary:
      '先肯定学生算对了化合价变化，再纠正「氧化/还原」与价态升降的对应，强调歧化反应里同一物质可兼任两种角色。',
  },
  {
    id: 'demo_chinese_01',
    isDemo: true,
    subject: '语文',
    grade_band: '初中',
    knowledge_points: ['文言文翻译', '词类活用'],
    question: '翻译下列句子：其一犬坐于前。（《狼》蒲松龄）',
    student_wrong_answer: '其中一只狗坐在前面。',
    wrong_reason: {
      category: '概念不清',
      analysis:
        '学生把「犬」理解成了名词「狗」。这里「犬」是名词作状语，「像狗一样」修饰「坐」，主语其实是「（其中）一只狼」。把活用词当普通名词直译，导致主语误判成狗，全句意思就错了。',
    },
    correct_solution: [
      '判断「犬」的词性：前文语境是两只狼，若译「一只狗」则与上下文矛盾，故「犬」非本义名词。',
      '识别活用：名词「犬」放在动词「坐」前作状语，译为「像狗一样」。',
      '确定主语：承前省略，是「其中一只狼」。',
      '整合：其中一只狼像狗一样蹲坐在（屠户）前面。',
    ],
    final_answer: '其中一只狼像狗一样蹲坐在（屠户的）前面。',
    variant_question: '翻译：其一犬坐于前中的「犬」与「其一狼洞其中」的「洞」在用法上有何异同？',
    variant_answer:
      '相同：都是词类活用。不同：「犬」是名词作状语（像狗一样），修饰动作方式；「洞」是名词作动词（打洞），直接充当谓语。前者表状态比喻，后者表动作行为。',
    insight_quote: '「犬」不是狗，是「像狗一样」，主语其实是那只狼。',
    chat_summary:
      '从上下文矛盾切入，引出「犬」的状语活用，再对比名词作动词的「洞」，帮学生建立词类活用的判断意识。',
  },
  {
    id: 'demo_english_01',
    isDemo: true,
    subject: '英语',
    grade_band: '高中',
    knowledge_points: ['虚拟语气', 'if 条件句'],
    question:
      'If I ______ you, I would take the job. （空格处应填）\nA. am  B. was  C. were  D. be',
    student_wrong_answer: '选 B. was，因为主语是 I，过去式用 was。',
    wrong_reason: {
      category: '概念不清',
      analysis:
        '学生按一般过去时的主谓一致规则选了 was，但这是与现在事实相反的虚拟条件句，be 动词在虚拟语气中统一用 were（无论人称）。属于没识别出「虚拟语气」这一语境，套用了陈述语气的语法规则。',
    },
    correct_solution: [
      '判断句型：主句是 I would take the job（would + 动词原形），提示这是虚拟条件句。',
      '语义：与现在事实相反（我不可能是你），用 if 虚拟条件句的现在时形式。',
      '规则：虚拟语气中 be 动词统一用 were，不随人称变化（If I were you…）。',
      '故选 C. were。这是固定表达 If I were you（我要是你）。',
    ],
    final_answer: 'C. were（If I were you 是与现在相反的虚拟语气固定用法）。',
    variant_question: '将 If I were you, I would take the job. 改写为与过去事实相反的虚拟语气。',
    variant_answer:
      'If I had been you, I would have taken the job. 从句用 had + 过去分词，主句用 would have + 过去分词，表示对过去已发生的事的相反假设。',
    insight_quote: '看到 would 就该想到虚拟语气，be 动词一律用 were。',
    chat_summary:
      '从主句 would 入手识别虚拟语气，讲清 were 不随人称变化的规则，再拓展到与过去相反的形式。',
  },
]

/** 演示卡的 id 集合，用于识别（如统计/清理） */
export function isDemoCard(card) {
  return !!card?.isDemo || String(card?.id || '').startsWith('demo_')
}
