import { BIOLOGY_QUESTIONS } from './biology.js'
import { EVERYDAY_SIGN_QUESTIONS } from './everydaySigns.js'
import { LANGUAGE_QUESTIONS } from './language.js'
import { PHYSICS_QUESTIONS } from './physics.js'
import { SOCIAL_QUESTIONS } from './social.js'
import { SUBJECT_META } from './shared.js'

export { SUBJECT_META }

export const REGULAR_QUESTIONS = [
  ...BIOLOGY_QUESTIONS,
  ...PHYSICS_QUESTIONS,
  ...SOCIAL_QUESTIONS,
  ...LANGUAGE_QUESTIONS,
]

export const FINAL_QUESTIONS = EVERYDAY_SIGN_QUESTIONS

export const QUESTION_BANK = [...REGULAR_QUESTIONS, ...FINAL_QUESTIONS]

export const QUESTION_BANK_TOTAL = QUESTION_BANK.length

function shuffle(items) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
  }
  return copy
}

function makeRound(question, finalGate = false) {
  // 每道题的正确选项都在 options[0]，这里随机决定它出现在左门还是右门。
  const ordered = Math.random() > 0.5 ? [question.options[1], question.options[0]] : question.options
  return {
    id: question.id,
    subject: question.subject,
    subjectLabel: SUBJECT_META[question.subject].label,
    kind: question.kind,
    kindLabel: finalGate ? '日常认门' : '认门',
    finalGate,
    title: question.title,
    prompt: question.prompt,
    hint: question.hint,
    doors: ordered.map((item, index) => ({
      correct: item.correct,
      aria: item.aria,
      sign: item.sign ? { ...item.sign } : undefined,
      figure: item.figure ? { ...item.figure } : undefined,
      key: `${question.id}-${index}`,
    })),
  }
}

/**
 * 每局 32 道门：
 * - 31 道从真实厕所门牌题库随机抽；
 * - 第 32 道固定从 8 道“日常女厕所门牌”里随机抽，推开就是女厕所。
 */
export function buildToiletRounds() {
  if (REGULAR_QUESTIONS.length < 31) {
    throw new Error(`题库不足：需要至少 31 道常规题，现有 ${REGULAR_QUESTIONS.length} 道`)
  }

  const finalQuestion = FINAL_QUESTIONS[Math.floor(Math.random() * FINAL_QUESTIONS.length)]
  const selected = shuffle(REGULAR_QUESTIONS).slice(0, 31)

  return [...selected.map((item) => makeRound(item)), makeRound(finalQuestion, true)]
}
