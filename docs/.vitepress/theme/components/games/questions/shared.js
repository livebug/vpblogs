// 四科厕所门牌的公共数据结构和配置。

export const SUBJECT_META = {
  biology: { label: '生物' },
  physics: { label: '物理' },
  social: { label: '社会' },
  language: { label: '语言' },
}

export function option(figure, aria) {
  return { figure, aria }
}

export function wordOption(text, aria = `写着 ${text} 的卡片`) {
  return option({ kind: 'word', text }, aria)
}

export function wordSign(text, aria, tone = 'cream') {
  return {
    style: Array.from(text).length > 6 ? 'text-small' : 'text',
    tone,
    icon: null,
    label: text,
    caption: '',
    aria,
  }
}

export function signQuestion(id, subject, title, prompt, hint, correctSign, wrongSign) {
  return {
    id,
    subject,
    kind: 'sign',
    title,
    prompt,
    hint,
    options: [
      { correct: true, sign: correctSign, aria: correctSign.aria },
      { correct: false, sign: wrongSign, aria: wrongSign.aria },
    ],
  }
}

/**
 * 统一题目结构。options 里第一项永远是正确答案，运行时再随机交换左右。
 */
export function question(id, subject, title, prompt, hint, correct, wrong) {
  return {
    id,
    subject,
    kind: 'figure',
    title,
    prompt,
    hint,
    options: [
      { ...correct, correct: true },
      { ...wrong, correct: false },
    ],
  }
}
