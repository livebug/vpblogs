// 最后一关的日常认门题：只用常见、正向书写的男女厕所标识，
// 不放镜像、倒写、告示、字母花招或特殊场景词。

const pict = (tone, icon, label, caption, aria) => ({
  style: 'classic',
  tone,
  icon,
  label,
  caption,
  aria,
})

const word = (tone, label, aria) => ({
  style: 'text',
  tone,
  icon: null,
  label,
  caption: '',
  aria,
})

const symbol = (tone, icon, label, aria) => ({
  style: 'symbol',
  tone,
  icon,
  label,
  caption: '',
  aria,
})

const iconOnly = (tone, icon, aria) => ({
  style: 'symbol',
  tone,
  icon,
  label: '',
  caption: '',
  aria,
})

const finalQuestion = (id, title, hint, correctSign, wrongSign) => ({
  id,
  subject: 'social',
  kind: 'sign',
  title,
  prompt: '哪扇门后是女厕所？',
  hint,
  options: [
    { correct: true, sign: correctSign, aria: correctSign.aria },
    { correct: false, sign: wrongSign, aria: wrongSign.aria },
  ],
})

export const EVERYDAY_SIGN_QUESTIONS = [
  finalQuestion(
    'sign-icons-text',
    '图标和文字',
    '裙装小人表示女性；“女”和 WOMEN 也表示女厕所。',
    pict('cream', 'female', '女', 'WOMEN', '女性标识：裙装小人，写着“女”和 WOMEN'),
    pict('cream', 'male', '男', 'MEN', '男性标识：裤装小人，写着“男”和 MEN'),
  ),
  finalQuestion(
    'sign-single-char',
    '中文门牌',
    '“女”代表女性，“男”代表男性。',
    word('cream', '女', '写着“女”的门牌'),
    word('cream', '男', '写着“男”的门牌'),
  ),
  finalQuestion(
    'sign-ci',
    '女厕门牌',
    '“女厕”是女厕所，“男厕”是男厕所。',
    word('cream', '女厕', '写着“女厕”的门牌'),
    word('cream', '男厕', '写着“男厕”的门牌'),
  ),
  finalQuestion(
    'sign-restroom',
    '洗手间',
    '“女洗手间”是女厕所，“男洗手间”是男厕所。',
    word('cream', '女洗手间', '写着“女洗手间”的门牌'),
    word('cream', '男洗手间', '写着“男洗手间”的门牌'),
  ),
  finalQuestion(
    'sign-english',
    '英文门牌',
    'WOMEN 是女士，MEN 是男士。',
    word('navy', 'WOMEN', '写着 WOMEN 的门牌'),
    word('navy', 'MEN', '写着 MEN 的门牌'),
  ),
  finalQuestion(
    'sign-ladies',
    '女士与男士',
    '“女士”指女性，“男士”指男性。',
    word('cream', '女士', '写着“女士”的门牌'),
    word('cream', '男士', '写着“男士”的门牌'),
  ),
  finalQuestion(
    'sign-symbols',
    '性别符号',
    '♀ 是女性符号，♂ 是男性符号。',
    symbol('cream', 'venus', '女', '女性符号 ♀ 和“女”'),
    symbol('cream', 'mars', '男', '男性符号 ♂ 和“男”'),
  ),
  finalQuestion(
    'sign-icon-only',
    '纯图标',
    '裙装小人是女性标识，裤装小人是男性标识。',
    iconOnly('cream', 'female', '女性裙装小人图标'),
    iconOnly('cream', 'male', '男性裤装小人图标'),
  ),
]
