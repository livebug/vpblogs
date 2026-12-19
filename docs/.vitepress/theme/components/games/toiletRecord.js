// 「找到女厕所」的本地最佳纪录与计时格式化。

// v5：真实厕所门牌题库版本的纪录；旧版纪录不再混用。
export const TOILET_RECORD_KEY = 'vpblogs:toilet-quest:best:v5'
export const MISTAKE_PENALTY_MS = 4000

function isValidRecord(value) {
  return (
    value &&
    typeof value === 'object' &&
    Number.isFinite(value.timeMs) &&
    value.timeMs >= 0 &&
    Number.isInteger(value.mistakes) &&
    value.mistakes >= 0
  )
}

export function toiletScore(run) {
  return Math.max(0, run.timeMs) + run.mistakes * MISTAKE_PENALTY_MS
}

export function loadToiletBest() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(TOILET_RECORD_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return isValidRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveToiletBest(run) {
  const candidate = {
    timeMs: Math.max(0, Math.round(run.timeMs)),
    mistakes: run.mistakes,
    at: Date.now(),
  }

  if (typeof window === 'undefined') {
    return { best: candidate, isNew: true }
  }

  const current = loadToiletBest()
  if (!current || toiletScore(candidate) < toiletScore(current)) {
    try {
      window.localStorage.setItem(TOILET_RECORD_KEY, JSON.stringify(candidate))
    } catch {
      // 隐私模式或存储空间不足时，游戏本身仍然可以继续。
    }
    return { best: candidate, isNew: true }
  }

  return { best: current, isNew: false }
}

export function formatToiletTime(ms) {
  const safe = Math.max(0, Number.isFinite(ms) ? ms : 0)
  if (safe < 60000) return `${(safe / 1000).toFixed(1)} 秒`
  const minutes = Math.floor(safe / 60000)
  const seconds = ((safe % 60000) / 1000).toFixed(1)
  return `${minutes} 分 ${seconds} 秒`
}

export function formatToiletClock(ms) {
  const safe = Math.max(0, Number.isFinite(ms) ? ms : 0)
  const minutes = Math.floor(safe / 60000)
  const seconds = Math.floor((safe % 60000) / 1000)
  const tenths = Math.floor((safe % 1000) / 100)
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`
}

export function gradeToiletRun(run, totalDoors = 8) {
  const fastLimit = Math.max(30000, totalDoors * 2800)
  if (run.mistakes === 0) {
    if (run.timeMs <= fastLimit) {
      return {
        label: '传说级 · 厕所雷达',
        note: '零失误，快得像提前踩过点。',
        tone: 'gold',
      }
    }
    return {
      label: '神级 · 一次到位',
      note: '一次都没推错，方向感满分。',
      tone: 'teal',
    }
  }
  if (run.mistakes <= 2) {
    return {
      label: '老练 · 稳中求胜',
      note: '推错几次不碍事，门最后还是开了。',
      tone: 'blue',
    }
  }
  return {
    label: '执着 · 门总会开的',
    note: '推错不少，但马桶不会跑。',
    tone: 'plum',
  }
}

export function recordSummary(record) {
  return `${formatToiletTime(record.timeMs)} · 推错 ${record.mistakes} 次`
}
