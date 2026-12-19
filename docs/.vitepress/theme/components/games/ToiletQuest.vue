<template>
  <div class="tq" :class="`tq--${phase}`">
    <div class="tq__bg" aria-hidden="true">
      <span class="tq__blob tq__blob--a"></span>
      <span class="tq__blob tq__blob--b"></span>
      <span class="tq__grid"></span>
    </div>

    <div class="tq__shell">
      <header class="tq__bar">
        <a class="tq__back" :href="withBase('/games/')" aria-label="返回游戏专区">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M15 5 8 12l7 7"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>游戏专区</span>
        </a>
        <span class="tq__brand">
          <span class="tq__brand-mark" aria-hidden="true"></span>
          找到女厕所
        </span>
        <button class="tq__help-btn" type="button" aria-label="打开通关小抄" @click="openHelp">
          ?
        </button>
      </header>

      <main class="tq__card">
        <!-- 封面 -->
        <section v-if="phase === 'intro'" class="intro">
          <div class="intro__copy">
            <span class="intro__eyebrow">
              <span class="intro__eyebrow-dot" aria-hidden="true"></span>
              GAME 01 · 跑酷认门
            </span>
            <h1 class="intro__title">找到<em>女厕所</em></h1>
            <p class="intro__lead">
              每局从 {{ questionBankTotal }} 道题库中随机抽 32 道题：前 31 道是生物、物理、社会、语言里的真实厕所门牌，最后一道是日常认门题。点一扇门，小人就朝那扇门跑过去撞——<strong>撞错了会被弹回来</strong>，但不会卡关。
            </p>
            <ul class="intro__rules" aria-label="玩法">
              <li><span>01</span>题库随机抽</li>
              <li><span>02</span>每关两扇门</li>
              <li><span>03</span>终点领马桶</li>
            </ul>
            <div class="intro__actions">
              <button type="button" class="btn btn--primary" @click="startRun">
                出发，撞第一扇门
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
              <button type="button" class="btn btn--ghost" @click="openHelp">
                先看通关小抄
              </button>
            </div>
            <p class="intro__record">
              <template v-if="best">最佳纪录：{{ recordSummary(best) }}</template>
              <template v-else>还没有纪录，第一局就是你的。</template>
            </p>
          </div>

          <div class="intro__art" aria-hidden="true">
            <span class="intro__spotlight"></span>
            <span class="intro__door intro__door--a"><span>?</span><i></i></span>
            <span class="intro__door intro__door--b"><span>?</span><i></i></span>
            <span class="intro__trophy"><ToiletTrophy /></span>
            <span class="intro__spark intro__spark--a">✦</span>
            <span class="intro__spark intro__spark--b">✧</span>
            <span class="intro__spark intro__spark--c">✦</span>
          </div>
        </section>

        <!-- 游戏进行中 -->
        <section v-else-if="phase === 'playing' && round" class="play">
          <div class="hud">
            <div class="hud__level">第 <b>{{ roundIndex + 1 }}</b> / {{ total }} 道门</div>
            <div class="hud__stats">
              <span class="hud__stat hud__stat--miss">推错 <b>{{ mistakes }}</b></span>
              <span class="hud__stat hud__stat--time" :aria-label="`用时 ${formatToiletClock(elapsed)}`">
                {{ formatToiletClock(elapsed) }}
              </span>
            </div>
          </div>
          <div
            class="progress"
            role="progressbar"
            aria-label="通关进度"
            aria-valuemin="1"
            :aria-valuemax="total"
            :aria-valuenow="roundIndex + 1"
          >
            <span class="progress__fill" :style="{ width: `${progressPercent}%` }"></span>
            <span class="progress__chapters" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
            </span>
          </div>

          <div :key="round.id" class="round">
            <div class="round__head">
              <div class="round__heading">
                <span class="round__eyebrow" :class="`round__eyebrow--${round.subject}`">
                  {{ round.subjectLabel }} · {{ round.kindLabel }} · ROUND {{ String(roundIndex + 1).padStart(2, '0') }}
                </span>
                <h1 id="tq-round-title" class="round__title">{{ round.title }}</h1>
                <p class="round__prompt">{{ round.prompt }}</p>
              </div>
              <button
                type="button"
                class="hint-toggle"
                :aria-expanded="hintOpen"
                aria-controls="tq-hint"
                @click="hintOpen = !hintOpen"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.6 1 1.2 1 2.5h6c0-1.3.3-1.9 1-2.5A6 6 0 0 0 12 3Z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                提示
              </button>
            </div>

            <p v-if="hintOpen" id="tq-hint" class="round__hint">{{ round.hint }}</p>

            <div v-if="round.notice" class="notice" :class="{ 'notice--flip': round.noticeFlip }" role="note">
              <span class="notice__pin notice__pin--l" aria-hidden="true"></span>
              <span class="notice__pin notice__pin--r" aria-hidden="true"></span>
              <span class="notice__label" aria-hidden="true">
                {{ round.noticeFlip ? '倒挂告示' : '告示' }}
              </span>
              <p class="notice__text">{{ round.notice }}</p>
            </div>

            <div
              ref="doorsRef"
              class="corridor"
              :class="walkerClasses"
              role="group"
              :aria-label="`第 ${roundIndex + 1} 关的两扇门`"
            >
              <div class="corridor__scene" aria-hidden="true">
                <span class="corridor__ceiling"></span>
                <span class="corridor__wall corridor__wall--left"></span>
                <span class="corridor__wall corridor__wall--right"></span>
                <span class="corridor__floor"></span>
              </div>

              <div class="track" :class="walkerClasses" aria-hidden="true">
                <span class="track__road"></span>
                <span class="track__chevron track__chevron--a"></span>
                <span class="track__chevron track__chevron--b"></span>
                <span class="track__chevron track__chevron--c"></span>
                <span class="track__dash"></span>
                <span
                  v-if="walkerState === 'bump' || walkerState === 'returning'"
                  class="track__burst"
                ></span>
              </div>

              <div class="doors">
                <button
                  v-for="(door, index) in round.doors"
                  :key="door.key"
                  type="button"
                  class="door"
                  :class="{
                    'is-open': openedDoorId === door.key,
                    'is-wrong': wrongDoorId === door.key,
                    'is-muted': locked && openedDoorId && openedDoorId !== door.key,
                  }"
                  :disabled="isDoorDisabled(door)"
                  :aria-label="doorAria(door, index)"
                  @click="chooseDoor(door, index)"
                >
                  <span class="door__stage">
                    <span class="door__reveal" aria-hidden="true">
                      <span class="door__reveal-glow"></span>
                      <ToiletTrophy v-if="finalReveal && door.correct" class="door__toilet" />
                      <span v-else class="door__next">→</span>
                    </span>
                    <span class="door__leaf" aria-hidden="true">
                      <span class="door__sign">
                        <GameSign
                          v-if="door.sign"
                          :sign="door.sign"
                          :arrow="door.sign.arrow ? (index === 0 ? 'right' : 'left') : null"
                        />
                        <QuizFigure
                          v-else
                          :figure="door.figure"
                          :subject="round.subject"
                        />
                      </span>
                      <span class="door__panel door__panel--top"></span>
                      <span class="door__panel door__panel--bottom"></span>
                      <span class="door__handle"></span>
                      <span class="door__kick"></span>
                      <span v-if="wrongDoorId === door.key" class="door__stamp">撞不开</span>
                    </span>
                  </span>
                </button>
              </div>

              <div
                class="walker"
                :class="[walkerClasses, { 'is-bonking': walkerState === 'bump' }]"
                aria-hidden="true"
              >
                <span v-if="walkerState === 'bump' || walkerState === 'returning'" class="walker__bonk">
                  {{ walkerState === 'bump' ? '咚!' : '↙ 弹回' }}
                </span>
                <QuestWalker :mood="walkerMood" />
              </div>
            </div>

            <p class="feedback" :class="`feedback--${feedback.tone}`" role="status" aria-live="polite">
              <span class="feedback__dot" aria-hidden="true"></span>
              <span>{{ feedback.text }}</span>
            </p>
          </div>
        </section>

        <!-- 通关 -->
        <section v-else-if="phase === 'reward'" class="reward" aria-labelledby="tq-reward-title">
          <span class="reward__eyebrow">MISSION COMPLETE · {{ total }} / {{ total }}</span>
          <h2
            id="tq-reward-title"
            ref="rewardTitle"
            class="reward__title"
            tabindex="-1"
          >
            马桶到手！
          </h2>
          <p class="reward__sub">女厕所，找到了。</p>

          <div class="reward__trophy">
            <span class="reward__halo" aria-hidden="true"></span>
            <span class="reward__ring" aria-hidden="true"></span>
            <ToiletTrophy class="reward__toilet" />
            <span class="reward__ribbon">女厕所马桶 × 1</span>
          </div>

          <div class="reward__stats">
            <div class="reward__stat">
              <span>用时</span>
              <strong>{{ formatToiletTime(finalTimeMs) }}</strong>
            </div>
            <div class="reward__stat">
              <span>推错</span>
              <strong>{{ mistakes }} 次</strong>
            </div>
          </div>

          <div class="reward__grade" :class="`reward__grade--${grade.tone}`">
            <span class="reward__grade-kicker">本局称号</span>
            <strong>{{ grade.label }}</strong>
            <p>{{ grade.note }}</p>
          </div>

          <p class="reward__record" :class="{ 'is-new': newRecord }">
            <span v-if="newRecord" class="reward__new">新纪录</span>
            <template v-if="newRecord">已记入本机最佳成绩。</template>
            <template v-else>最佳纪录：{{ best ? recordSummary(best) : '暂无' }}</template>
          </p>

          <div class="reward__actions">
            <button type="button" class="btn btn--primary" @click="startRun">再来一局</button>
            <a class="btn btn--ghost" :href="withBase('/games/')">回到游戏专区</a>
          </div>
        </section>

        <div v-if="phase === 'reward'" class="confetti-layer" aria-hidden="true">
          <span
            v-for="(piece, index) in confetti"
            :key="index"
            class="confetti"
            :style="piece"
          ></span>
        </div>
      </main>

      <footer class="tq__foot">
        <span class="tq__foot-dot" aria-hidden="true"></span>
        没有体力值，没有广告。选错门只会多一次“推错”。
      </footer>
    </div>

    <Teleport to="body">
      <Transition name="help-sheet">
        <div v-if="helpOpen" class="help-layer" @click.self="closeHelp">
          <section
            ref="helpPanel"
            class="help"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tq-help-title"
            aria-describedby="tq-help-desc"
          >
            <div class="help__head">
              <div>
                <span class="help__eyebrow">CHEAT SHEET</span>
                <h2 id="tq-help-title" class="help__title">通关小抄</h2>
              </div>
              <button
                ref="helpClose"
                type="button"
                class="help__close"
                aria-label="关闭通关小抄"
                @click="closeHelp"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="m6 6 12 12M18 6 6 18"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </svg>
              </button>
            </div>

            <p id="tq-help-desc" class="help__desc">
              每局从 {{ questionBankTotal }} 道题里随机抽 32 道；前 31 道来自真实厕所门牌题库，最后一关是日常认门题。
            </p>

            <div class="help__subjects" aria-label="题库科目">
              <span class="help__subject help__subject--biology">生物</span>
              <span class="help__subject help__subject--physics">物理</span>
              <span class="help__subject help__subject--social">社会</span>
              <span class="help__subject help__subject--language">语言</span>
            </div>

            <ul class="help__rules">
              <li>每关两扇门；小人站在起跑线前；点一扇门就开跑。</li>
              <li>选错的那扇撞不开，记 1 次“推错”；换另一扇继续，不会卡关。</li>
              <li>最后一道门答对后，就能找到女厕所、领取马桶。</li>
              <li>用时和推错只影响纪录和称号；打开小抄时会自动暂停计时。</li>
              <li>不会的题点关卡里的“提示”；真实厕所门牌的小抄在下面。</li>
            </ul>

            <details class="help__details">
              <summary>真实厕所门牌小抄（不会时展开）</summary>

              <h3 class="help__subhead">前 31 道 · 真实厕所门牌</h3>
              <ul class="help__rules help__rules--sign">
                <li><b>语言：</b>德语 D=Damen（女）、H=Herren（男）；爱尔兰语 M=Mná（女）、F=Fir（男）。</li>
                <li><b>社会：</b>日本常见红女蓝男；波兰圆圈女、倒三角男；抽象门牌按案例给出的约定。</li>
                <li><b>生物：</b>动物按雌雄特征：雄狮有鬃毛、雄孔雀尾屏艳丽、雌袋鼠有育儿袋；XX 是女性。</li>
                <li><b>物理：</b>公式门牌按 F=Female、m=Men 的字母梗，F 所在的一边是女厕所。</li>
                <li>这些门牌取材自真实的厕所标识报道和网络图片；具体题目点“提示”查看解释。</li>
              </ul>

              <h3 class="help__subhead">最后一关 · 日常女厕所门牌</h3>
              <div class="help__legend">
                <div class="help__item">
                  <span class="help__icon"><RestroomIcon name="female" /></span>
                  <span class="help__copy"><b>裙装小人</b><small>女厕所</small></span>
                </div>
                <div class="help__item">
                  <span class="help__icon"><RestroomIcon name="male" /></span>
                  <span class="help__copy"><b>裤装小人</b><small>男厕所</small></span>
                </div>
                <div class="help__item">
                  <span class="help__icon help__icon--glyph">♀</span>
                  <span class="help__copy"><b>♀ 符号</b><small>女</small></span>
                </div>
                <div class="help__item">
                  <span class="help__icon help__icon--glyph">♂</span>
                  <span class="help__copy"><b>♂ 符号</b><small>男</small></span>
                </div>
                <div class="help__item help__item--wide help__item--text">
                  <span class="help__copy">
                    <b>女 · 女厕 · 女洗手间 · 女士 · WOMEN</b>
                    <small>女厕所</small>
                  </span>
                </div>
                <div class="help__item help__item--wide help__item--text">
                  <span class="help__copy">
                    <b>男 · 男厕 · 男洗手间 · 男士 · MEN</b>
                    <small>男厕所</small>
                  </span>
                </div>
              </div>

              <div class="help__note">
                <strong>最后一关是日常门牌，不玩花招。</strong>
                <span>标识都按正常方向、正常写法出现；照着常见男女标识选即可。</span>
              </div>
            </details>

            <button type="button" class="btn btn--primary btn--full" @click="closeHelp">
              记住了，继续找
            </button>
          </section>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import GameSign from './GameSign.vue'
import QuizFigure from './QuizFigure.vue'
import QuestWalker from './QuestWalker.vue'
import RestroomIcon from './RestroomIcon.vue'
import ToiletTrophy from './ToiletTrophy.vue'
import { buildToiletRounds, QUESTION_BANK_TOTAL } from './questions/index.js'
import {
  formatToiletClock,
  formatToiletTime,
  gradeToiletRun,
  loadToiletBest,
  recordSummary,
  saveToiletBest,
} from './toiletRecord.js'

const questionBankTotal = QUESTION_BANK_TOTAL
const phase = ref('intro')
const rounds = ref([])
const roundIndex = ref(0)
const elapsed = ref(0)
const mistakes = ref(0)
const openedDoorId = ref(null)
const wrongDoorId = ref(null)
const locked = ref(false)
const hintOpen = ref(false)
const helpOpen = ref(false)
const finalReveal = ref(false)
const finalTimeMs = ref(0)
const walkerSide = ref(null)
const walkerState = ref('idle')
const feedback = ref({ tone: 'idle', text: '小人站在起跑线前；点一扇门就开跑。' })
const best = ref(null)
const newRecord = ref(false)
const confetti = ref([])

const doorsRef = ref(null)
const rewardTitle = ref(null)
const helpPanel = ref(null)
const helpClose = ref(null)

let activeFocus = null
let timerId = null
let queueId = null
let startedAt = 0
let pausedAt = 0
let pausedByHelp = false
let pendingDoor = null
let previousBodyOverflow = ''
let bodyLocked = false

const RUN_MS = 240
const CORRECT_HOLD_MS = 760
const FINAL_HOLD_MS = 1250
const BUMP_MS = 330
const RETURN_MS = 430

const total = computed(() => rounds.value.length)
const round = computed(() => rounds.value[roundIndex.value] || null)
const grade = computed(() =>
  gradeToiletRun({ timeMs: finalTimeMs.value, mistakes: mistakes.value }, total.value || 8),
)
const progressPercent = computed(() =>
  total.value ? Math.min(100, ((roundIndex.value + 1) / total.value) * 100) : 0,
)
const walkerClasses = computed(() => ({
  'is-left': walkerSide.value === 'left',
  'is-right': walkerSide.value === 'right',
  'is-running': walkerState.value === 'running',
  'is-bump': walkerState.value === 'bump',
  'is-returning': walkerState.value === 'returning',
  'is-entering': walkerState.value === 'entering',
}))
const walkerMood = computed(() =>
  walkerState.value === 'returning' ? 'running' : walkerState.value,
)

function clearTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId)
    timerId = null
  }
}

function clearQueue() {
  if (queueId !== null) {
    window.clearTimeout(queueId)
    queueId = null
  }
}

function later(callback, delay) {
  clearQueue()
  queueId = window.setTimeout(() => {
    queueId = null
    callback()
  }, delay)
}

function startTimer() {
  clearTimer()
  startedAt = Date.now()
  elapsed.value = 0
  timerId = window.setInterval(() => {
    elapsed.value = Date.now() - startedAt
  }, 100)
}

function stopTimer() {
  clearTimer()
}

// 看小抄时暂停计时，关掉小抄后接着算，避免查资料被计时惩罚。
function pauseTimerForHelp() {
  if (phase.value !== 'playing' || locked.value || pausedByHelp || timerId === null) return
  pausedByHelp = true
  pausedAt = Date.now()
  clearTimer()
}

function resumeTimerAfterHelp() {
  if (!pausedByHelp) return
  pausedByHelp = false
  if (phase.value !== 'playing') return
  startedAt += Math.max(0, Date.now() - pausedAt)
  timerId = window.setInterval(() => {
    elapsed.value = Date.now() - startedAt
  }, 100)
}

function buildConfetti() {
  const colors = ['#ffd166', '#ff8fb6', '#4fe0cf', '#c8b6ff', '#fff3dc', '#ff9c6b']
  confetti.value = Array.from({ length: 34 }, (_, index) => {
    const roundPiece = Math.random() > 0.72
    return {
      left: `${Math.random() * 100}%`,
      width: `${roundPiece ? 5 + Math.random() * 5 : 6 + Math.random() * 5}px`,
      height: `${roundPiece ? 5 + Math.random() * 5 : 10 + Math.random() * 10}px`,
      backgroundColor: colors[index % colors.length],
      borderRadius: roundPiece ? '50%' : '2px',
      animationDelay: `${-Math.random() * 3.2}s`,
      animationDuration: `${2.6 + Math.random() * 1.8}s`,
      '--confetti-drift': `${Math.random() * 120 - 60}px`,
      '--confetti-spin': `${Math.random() * 1080 - 540}deg`,
    }
  })
}

function focusFirstAvailableDoor() {
  nextTick(() => {
    if (phase.value !== 'playing') return
    const buttons = doorsRef.value?.querySelectorAll('.door:not(:disabled)')
    buttons?.[0]?.focus({ preventScroll: true })
  })
}

function buzz(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern)
    } catch {
      // 有些浏览器会拒绝震动，忽略即可。
    }
  }
}

function startRun() {
  clearTimer()
  clearQueue()
  pausedByHelp = false
  rounds.value = buildToiletRounds()
  roundIndex.value = 0
  elapsed.value = 0
  mistakes.value = 0
  openedDoorId.value = null
  wrongDoorId.value = null
  locked.value = false
  hintOpen.value = false
  finalReveal.value = false
  finalTimeMs.value = 0
  newRecord.value = false
  confetti.value = []
  pendingDoor = null
  walkerSide.value = null
  walkerState.value = 'idle'
  feedback.value = { tone: 'idle', text: '小人站在起跑线前；点一扇门就开跑。' }
  phase.value = 'playing'
  startTimer()
  focusFirstAvailableDoor()
}

function isDoorDisabled(door) {
  return locked.value || wrongDoorId.value === door.key
}

function doorAria(door, index) {
  const side = index === 0 ? '左边' : '右边'
  const arrowText = door.sign?.arrow ? `，箭头指向${index === 0 ? '右边' : '左边'}的门` : ''
  return `第 ${roundIndex.value + 1} 关，${side}的门。选项：${door.aria}${arrowText}`
}

function chooseDoor(door, index) {
  if (phase.value !== 'playing' || locked.value) return
  if (wrongDoorId.value === door.key) return

  locked.value = true
  hintOpen.value = false
  pendingDoor = door
  walkerSide.value = index === 0 ? 'left' : 'right'
  walkerState.value = 'running'
  feedback.value = { tone: 'idle', text: '小人跑起来了——冲！' }
  later(resolveWalk, RUN_MS)
}

function resolveWalk() {
  const chosen = pendingDoor
  if (!chosen || phase.value !== 'playing') return
  const isFinal = roundIndex.value === total.value - 1

  if (chosen.correct) {
    openedDoorId.value = chosen.key
    walkerState.value = 'entering'
    finalReveal.value = isFinal

    if (isFinal) {
      finalTimeMs.value = Date.now() - startedAt
      elapsed.value = finalTimeMs.value
      stopTimer()
      feedback.value = { tone: 'ok', text: '撞开了！里面就是女厕所和它的马桶。' }
      later(showReward, FINAL_HOLD_MS)
    } else {
      feedback.value = { tone: 'ok', text: '撞开了，就是这里！' }
      buzz(24)
      later(goToNextRound, CORRECT_HOLD_MS)
    }
    return
  }

  wrongDoorId.value = chosen.key
  mistakes.value += 1
  walkerState.value = 'bump'
  feedback.value = { tone: 'bad', text: '撞不开——小人被弹回来了。换一扇门冲。' }
  buzz([22, 26, 22])

  later(() => {
    if (phase.value !== 'playing') return
    walkerSide.value = null
    walkerState.value = 'returning'
    later(() => {
      if (phase.value !== 'playing') return
      pendingDoor = null
      walkerState.value = 'idle'
      locked.value = false
      feedback.value = { tone: 'idle', text: '换一扇门，再冲一次。' }
      focusFirstAvailableDoor()
    }, RETURN_MS)
  }, BUMP_MS)
}

function goToNextRound() {
  if (phase.value !== 'playing') return
  if (roundIndex.value >= total.value - 1) return
  roundIndex.value += 1
  openedDoorId.value = null
  wrongDoorId.value = null
  locked.value = false
  hintOpen.value = false
  finalReveal.value = false
  pendingDoor = null
  walkerSide.value = null
  walkerState.value = 'idle'
  feedback.value = { tone: 'idle', text: '小人站在起跑线前；点一扇门就开跑。' }
  focusFirstAvailableDoor()
}

function showReward() {
  if (phase.value !== 'playing') return
  phase.value = 'reward'
  finalReveal.value = false
  openedDoorId.value = null
  hintOpen.value = false
  locked.value = false
  pendingDoor = null
  walkerSide.value = null
  walkerState.value = 'idle'
  const result = saveToiletBest({ timeMs: finalTimeMs.value, mistakes: mistakes.value })
  best.value = result.best
  newRecord.value = result.isNew
  buildConfetti()
  nextTick(() => {
    rewardTitle.value?.focus({ preventScroll: true })
  })
}

function openHelp() {
  if (typeof document !== 'undefined') {
    activeFocus = document.activeElement
  }
  pauseTimerForHelp()
  helpOpen.value = true
}

function closeHelp() {
  if (!helpOpen.value) return
  helpOpen.value = false
  resumeTimerAfterHelp()
  const target = activeFocus
  activeFocus = null
  nextTick(() => {
    target?.focus?.({ preventScroll: true })
  })
}

function onKeydown(event) {
  if (!helpOpen.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    closeHelp()
    return
  }

  if (event.key !== 'Tab' || !helpPanel.value) return

  const focusable = Array.from(
    helpPanel.value.querySelectorAll(
      'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.offsetParent !== null)

  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(helpOpen, async (open) => {
  if (typeof document === 'undefined') return
  if (open) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    bodyLocked = true
    await nextTick()
    helpClose.value?.focus({ preventScroll: true })
  } else if (bodyLocked) {
    document.body.style.overflow = previousBodyOverflow
    bodyLocked = false
  }
})

onMounted(() => {
  best.value = loadToiletBest()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  clearTimer()
  clearQueue()
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
  if (typeof document !== 'undefined' && bodyLocked) {
    document.body.style.overflow = previousBodyOverflow
    bodyLocked = false
  }
})
</script>

<style scoped>
.tq,
.tq *,
.tq *::before,
.tq *::after {
  box-sizing: border-box;
}

.tq {
  --tq-ink: #fff8ee;
  --tq-muted: #b8bdd6;
  --tq-faint: #8d93b0;
  --tq-pink: #ff8fb6;
  --tq-pink-strong: #ff5c8a;
  --tq-teal: #4fe0cf;
  --tq-gold: #ffd166;
  --tq-line: rgba(255, 255, 255, 0.12);
  --tq-card-pad: clamp(18px, 4vw, 30px);
  position: relative;
  isolation: isolate;
  min-height: calc(100vh - var(--vp-nav-height, 64px));
  min-height: calc(100svh - var(--vp-nav-height, 64px));
  overflow: hidden;
  padding: clamp(14px, 2.5vw, 26px) clamp(12px, 3vw, 24px) 44px;
  color: var(--tq-ink);
  font-family: inherit;
  font-size: 15px;
  line-height: 1.5;
  background:
    radial-gradient(900px 520px at 8% 0%, rgba(255, 92, 138, 0.18), transparent 61%),
    radial-gradient(760px 580px at 96% 26%, rgba(79, 224, 207, 0.13), transparent 56%),
    radial-gradient(720px 520px at 50% 100%, rgba(129, 95, 255, 0.17), transparent 61%),
    #080b1a;
}

.tq__bg {
  position: absolute;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.tq__blob {
  position: absolute;
  width: 440px;
  height: 440px;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.35;
}

.tq__blob--a {
  top: -210px;
  left: -180px;
  background: #ff4f86;
}

.tq__blob--b {
  right: -210px;
  bottom: -220px;
  background: #3ecfbf;
}

.tq__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at 50% 18%, #000 0%, transparent 72%);
}

.tq__shell {
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
}

.tq__bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.tq__back {
  display: inline-flex;
  gap: 3px;
  align-items: center;
  justify-self: start;
  min-height: 40px;
  padding: 6px 2px;
  color: var(--tq-muted);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s ease;
}

.tq__back svg {
  width: 18px;
  height: 18px;
}

.tq__back:hover {
  color: var(--tq-ink);
}

.tq__brand {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  justify-self: center;
  color: var(--tq-ink);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.tq__brand-mark {
  position: relative;
  display: inline-block;
  width: 10px;
  height: 13px;
  background: linear-gradient(180deg, var(--tq-pink), #c94175);
  border-radius: 5px 5px 2px 2px;
  box-shadow: 0 0 12px rgba(255, 92, 138, 0.5);
}

.tq__brand-mark::after {
  position: absolute;
  right: 2px;
  bottom: 3px;
  width: 2px;
  height: 2px;
  content: '';
  background: var(--tq-gold);
  border-radius: 50%;
}

.tq__help-btn {
  display: grid;
  justify-self: end;
  width: 38px;
  height: 38px;
  padding: 0;
  place-items: center;
  color: var(--tq-ink);
  font: inherit;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--tq-line);
  border-radius: 50%;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.tq__help-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.28);
  transform: translateY(-1px);
}

.tq__card {
  position: relative;
  overflow: hidden;
  padding: var(--tq-card-pad);
  background:
    radial-gradient(500px 260px at 85% 0%, rgba(255, 143, 182, 0.12), transparent 70%),
    linear-gradient(158deg, rgba(32, 38, 70, 0.97), rgba(14, 18, 40, 0.99) 58%, rgba(23, 17, 50, 0.99));
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 30px;
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.tq__card::before {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  content: '';
  background-image: radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px);
  background-size: 22px 22px;
  opacity: 0.35;
  mask-image: linear-gradient(180deg, #000, transparent 64%);
}

.tq__card > section {
  position: relative;
  z-index: 1;
}

.tq__foot {
  display: flex;
  gap: 7px;
  align-items: center;
  justify-content: center;
  margin-top: 12px;
  color: var(--tq-faint);
  font-size: 11px;
  line-height: 1.5;
  text-align: center;
}

.tq__foot-dot {
  flex: none;
  width: 5px;
  height: 5px;
  background: var(--tq-teal);
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(79, 224, 207, 0.8);
}

/* 通用按钮 */
.btn {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 20px;
  color: var(--tq-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 800;
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: 999px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;
}

.btn svg {
  width: 18px;
  height: 18px;
}

.btn--primary {
  color: #2a0b19;
  background: linear-gradient(135deg, #ffd2a1 0%, #ff9dbd 42%, #ff6e99 100%);
  box-shadow:
    0 10px 24px rgba(255, 92, 138, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.46);
}

.btn--ghost {
  color: var(--tq-ink);
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.18);
}

.btn--full {
  width: 100%;
}

.btn:hover {
  transform: translateY(-2px);
}

.btn--primary:hover {
  box-shadow:
    0 14px 30px rgba(255, 92, 138, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.btn--ghost:hover {
  background: rgba(255, 255, 255, 0.09);
  border-color: rgba(255, 255, 255, 0.32);
}

.btn:active {
  transform: translateY(0) scale(0.985);
}

.tq button:focus-visible,
.tq a:focus-visible {
  outline: 3px solid #ffe08a;
  outline-offset: 3px;
}

/* 封面 */
.intro {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: clamp(14px, 3vw, 28px);
  align-items: center;
  min-height: 404px;
  animation: tq-fade-up 0.5s ease both;
}

.intro__copy {
  position: relative;
  z-index: 2;
}

.intro__eyebrow,
.reward__eyebrow {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  color: var(--tq-teal);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.17em;
}

.intro__eyebrow-dot {
  width: 6px;
  height: 6px;
  background: var(--tq-teal);
  border-radius: 50%;
  box-shadow: 0 0 10px rgba(79, 224, 207, 0.85);
}

.intro__title {
  margin: 12px 0 0;
  font-size: clamp(38px, 6.8vw, 58px);
  font-weight: 900;
  line-height: 1.04;
  letter-spacing: -0.06em;
}

.intro__title em {
  display: inline-block;
  margin-left: 0.06em;
  color: transparent;
  font-style: normal;
  background: linear-gradient(120deg, #ffe3b5 0%, #ffb1c8 38%, #ff7fa9 72%, #b7a4ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  filter: drop-shadow(0 8px 22px rgba(255, 127, 169, 0.25));
}

.intro__lead {
  max-width: 29em;
  margin: 14px 0 0;
  color: var(--tq-muted);
  font-size: clamp(13px, 1.9vw, 14.5px);
  line-height: 1.8;
}

.intro__lead strong {
  color: #ffd9e5;
  font-weight: 700;
}

.intro__rules {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 0;
  margin: 16px 0 0;
  list-style: none;
}

.intro__rules li {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  padding: 5px 10px 5px 6px;
  color: #e4e1f5;
  font-size: 11px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
}

.intro__rules li span {
  display: grid;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  place-items: center;
  color: #371220;
  font-size: 9px;
  font-weight: 900;
  background: linear-gradient(135deg, #ffe0b2, #ff93b8);
  border-radius: 50%;
}

.intro__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  align-items: center;
  margin-top: 20px;
}

.intro__record {
  margin: 12px 0 0;
  color: var(--tq-faint);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.intro__art {
  position: relative;
  align-self: stretch;
  min-height: 300px;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 58%, rgba(255, 143, 182, 0.24), transparent 58%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.02), rgba(0, 0, 0, 0.15));
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.intro__spotlight {
  position: absolute;
  top: -70%;
  left: 50%;
  width: 120%;
  height: 150%;
  background: conic-gradient(
    from 202deg at 50% 0%,
    transparent 0deg,
    rgba(255, 214, 149, 0.16) 18deg,
    transparent 40deg
  );
  transform: translateX(-50%);
  pointer-events: none;
}

.intro__door {
  position: absolute;
  bottom: 12%;
  display: grid;
  width: 72px;
  height: 132px;
  place-items: center;
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.09), transparent 28% 78%, rgba(0, 0, 0, 0.16)),
    linear-gradient(164deg, #2b5a5d, #153235 76%);
  border: 3px solid #ecd6bd;
  border-radius: 38px 38px 8px 8px;
  box-shadow:
    0 16px 22px rgba(0, 0, 0, 0.34),
    inset 0 0 0 1px rgba(255, 255, 255, 0.1);
}

.intro__door span {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  color: #ffe4ac;
  font-size: 23px;
  font-weight: 900;
  background: rgba(8, 15, 31, 0.48);
  border: 1.5px solid rgba(255, 228, 172, 0.5);
  border-radius: 50%;
  box-shadow: 0 0 20px rgba(255, 209, 102, 0.18);
}

.intro__door i {
  position: absolute;
  top: 58%;
  right: 9px;
  width: 8px;
  height: 8px;
  background: radial-gradient(circle at 35% 30%, #fff3c2, #d5a348 58%, #8c5c20);
  border: 1px solid #6d4718;
  border-radius: 50%;
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.38);
}

.intro__door--a {
  left: 7%;
  transform: rotate(-4deg);
  animation: door-bob 4.8s ease-in-out infinite;
}

.intro__door--b {
  right: 7%;
  transform: rotate(4deg);
  animation: door-bob 4.8s ease-in-out -2.2s infinite;
}

.intro__trophy {
  position: absolute;
  top: 48%;
  left: 50%;
  z-index: 2;
  width: 62%;
  max-width: 190px;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 18px 24px rgba(0, 0, 0, 0.24));
}

.intro__trophy :deep(.toilet-trophy) {
  animation: none;
}

.intro__spark {
  position: absolute;
  color: var(--tq-gold);
  font-size: 24px;
  line-height: 1;
  text-shadow: 0 0 16px rgba(255, 209, 102, 0.5);
  animation: spark-pulse 3.4s ease-in-out infinite;
}

.intro__spark--a {
  top: 12%;
  left: 14%;
}

.intro__spark--b {
  top: 19%;
  right: 13%;
  color: var(--tq-pink);
  font-size: 17px;
  animation-delay: -1.5s;
}

.intro__spark--c {
  bottom: 15%;
  left: 50%;
  color: var(--tq-teal);
  font-size: 16px;
  animation-delay: -2.4s;
}

/* HUD */
.play {
  position: relative;
}

.hud {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.hud__level {
  color: #d7d4e7;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.hud__level b {
  color: var(--tq-ink);
  font-size: 17px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}

.hud__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
}

.hud__stat {
  padding: 4px 9px;
  color: #e3e0f4;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.hud__stat b {
  color: var(--tq-pink);
  font-size: 12px;
  font-weight: 900;
}

.hud__stat--time {
  color: #ffe5ad;
  background: rgba(255, 209, 102, 0.08);
  border-color: rgba(255, 209, 102, 0.18);
}

.progress {
  position: relative;
  height: 6px;
  margin-top: 10px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.13);
  border-radius: 999px;
}

.progress__fill {
  position: absolute;
  inset: 0 auto 0 0;
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #2abbaa 0%, var(--tq-teal) 52%, var(--tq-gold) 78%, var(--tq-pink-strong) 100%);
  border-radius: 999px;
  box-shadow: 0 0 14px rgba(255, 92, 138, 0.35);
  transition: width 0.36s ease;
}

.progress__chapters {
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: space-evenly;
  pointer-events: none;
}

.progress__chapters i {
  display: block;
  width: 1px;
  height: 100%;
  background: rgba(8, 11, 26, 0.6);
}

.round {
  margin-top: 14px;
  animation: tq-fade-up 0.34s ease both;
}

.round__head {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  justify-content: space-between;
}

.round__heading {
  min-width: 0;
}

.round__eyebrow {
  display: block;
  color: var(--tq-teal);
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.round__eyebrow--biology {
  color: #7de0a7;
}

.round__eyebrow--physics {
  color: #86b9ff;
}

.round__eyebrow--social {
  color: #ffd166;
}

.round__eyebrow--language {
  color: #c8a9ff;
}

.round__title {
  margin: 4px 0 0;
  color: var(--tq-ink);
  font-size: clamp(23px, 3.9vw, 30px);
  font-weight: 900;
  line-height: 1.16;
  letter-spacing: -0.03em;
}

.round__prompt {
  margin: 5px 0 0;
  color: var(--tq-muted);
  font-size: 12.5px;
  line-height: 1.55;
}

.hint-toggle {
  display: inline-flex;
  flex: none;
  gap: 4px;
  align-items: center;
  padding: 6px 10px;
  color: #ffe5ad;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(255, 209, 102, 0.08);
  border: 1px solid rgba(255, 209, 102, 0.22);
  border-radius: 999px;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.hint-toggle svg {
  width: 14px;
  height: 14px;
}

.hint-toggle:hover,
.hint-toggle[aria-expanded='true'] {
  background: rgba(255, 209, 102, 0.16);
  border-color: rgba(255, 209, 102, 0.42);
}

.round__hint {
  margin: 9px 0 0;
  padding: 8px 11px;
  color: #ffe8b9;
  font-size: 12px;
  line-height: 1.55;
  background: rgba(255, 209, 102, 0.08);
  border-left: 3px solid var(--tq-gold);
  border-radius: 9px;
  animation: tq-fade-in 0.22s ease both;
}

.notice {
  position: relative;
  z-index: 3;
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 10px 20px;
  margin: 11px 0 0;
  color: #43280a;
  background: linear-gradient(180deg, #fff1c4, #ffdc8d);
  border: 1px solid #d9aa43;
  border-radius: 10px;
  box-shadow:
    0 7px 16px rgba(0, 0, 0, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  transform-origin: center;
}

.notice::before,
.notice::after {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 9px;
  pointer-events: none;
  content: '';
  background: repeating-linear-gradient(135deg, #3e2a12 0 4px, #ffd166 4px 8px);
  opacity: 0.8;
}

.notice::before {
  left: 0;
  border-radius: 9px 0 0 9px;
}

.notice::after {
  right: 0;
  border-radius: 0 9px 9px 0;
}

.notice--flip {
  transform: rotate(180deg);
}

.notice__pin {
  position: absolute;
  top: -4px;
  z-index: 2;
  width: 8px;
  height: 8px;
  background: radial-gradient(circle at 35% 30%, #fff, #c88d3c 55%, #7d4e16);
  border-radius: 50%;
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.3);
}

.notice__pin--l {
  left: 15px;
}

.notice__pin--r {
  right: 15px;
}

.notice__label {
  flex: none;
  padding: 3px 6px;
  color: #fff7e6;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 0.08em;
  background: #6a3d0b;
  border-radius: 5px;
  transform: rotate(-3deg);
}

.notice__text {
  margin: 0;
  color: #43280a;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
}

/* 两扇门与走廊 */
.corridor {
  position: relative;
  max-width: 460px;
  padding-bottom: 18px;
  margin: 14px auto 0;
  perspective: 520px;
  perspective-origin: 50% 38%;
}

/* 3D 走廊：地面、天花板、两侧墙向消失点汇聚。 */
.corridor__scene {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  transform-style: preserve-3d;
}

.corridor__floor {
  position: absolute;
  right: -6%;
  bottom: 0;
  left: -6%;
  height: 42%;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.06) 0 1px,
      transparent 1px 14%
    ),
    repeating-linear-gradient(
      0deg,
      rgba(255, 255, 255, 0.05) 0 1px,
      transparent 1px 22%
    ),
    linear-gradient(180deg, rgba(126, 214, 255, 0.08), rgba(255, 143, 182, 0.12) 70%, rgba(255, 143, 182, 0.04));
  border-top: 1px solid rgba(159, 224, 255, 0.18);
  transform-origin: 50% 0%;
  transform: rotateX(62deg);
}

.corridor__ceiling {
  position: absolute;
  top: 0;
  right: -6%;
  left: -6%;
  height: 18%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  transform-origin: 50% 100%;
  transform: rotateX(-58deg);
}

.corridor__wall {
  position: absolute;
  top: 8%;
  bottom: 12%;
  width: 8%;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.04), transparent);
}

.corridor__wall--left {
  left: 0;
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  transform-origin: 100% 50%;
  transform: rotateY(28deg);
}

.corridor__wall--right {
  right: 0;
  border-left: 1px solid rgba(255, 255, 255, 0.06);
  transform-origin: 0% 50%;
  transform: rotateY(-28deg);
}

/* 跑道：冲刺时地面向后滚，停下来就静止。 */
.track {
  position: absolute;
  right: 4%;
  bottom: 0;
  left: 4%;
  height: 32%;
  overflow: hidden;
  pointer-events: none;
  mask-image: linear-gradient(to top, #000 0 56%, transparent 100%);
  -webkit-mask-image: linear-gradient(to top, #000 0 56%, transparent 100%);
}

.track__road {
  position: absolute;
  inset: auto 0 0;
  height: 46%;
  background:
    linear-gradient(180deg, rgba(126, 214, 255, 0.14), rgba(126, 214, 255, 0.02) 46%, transparent),
    radial-gradient(ellipse at 50% 100%, rgba(255, 143, 182, 0.24), transparent 64%);
  border-top: 1px solid rgba(159, 224, 255, 0.22);
}

.track__chevron {
  position: absolute;
  bottom: 16%;
  width: 30%;
  height: 3px;
  background: repeating-linear-gradient(
    90deg,
    rgba(255, 214, 160, 0.85) 0 12px,
    transparent 12px 22px
  );
  border-radius: 2px;
  opacity: 0.42;
  transform: perspective(90px) rotateX(58deg);
}

.track__chevron--a {
  left: -6%;
}

.track__chevron--b {
  left: 34%;
}

.track__chevron--c {
  left: 74%;
}

.track__dash {
  position: absolute;
  bottom: 8%;
  left: 50%;
  width: 2px;
  height: 26%;
  background: repeating-linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.5) 0 6px,
    transparent 6px 14px
  );
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.track.is-running .track__chevron {
  animation: tq-road-roll 0.42s linear infinite;
}

.track.is-running .track__dash {
  opacity: 0.7;
  animation: tq-road-roll 0.42s linear infinite;
}

.track.is-returning .track__chevron {
  animation: tq-road-roll 0.5s linear infinite reverse;
}

.track__burst {
  position: absolute;
  bottom: 10%;
  left: 50%;
  width: 116px;
  height: 116px;
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.55) 0 18%, transparent 60%),
    repeating-conic-gradient(
      from 8deg,
      rgba(255, 175, 194, 0.72) 0 7deg,
      transparent 7deg 30deg
    );
  border-radius: 50%;
  transform: translate(-50%, 32%) scale(0.32);
  animation: tq-impact 0.44s cubic-bezier(0.2, 0.9, 0.3, 1) both;
}

.doors {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(10px, 3vw, 18px);
  align-items: stretch;
  width: 100%;
}

.door {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: 20px;
  outline: none;
  transition:
    transform 0.22s ease,
    opacity 0.24s ease,
    filter 0.24s ease;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.corridor .door {
  transform: perspective(520px) translateZ(-40px);
  transform-origin: 50% 100%;
  transition:
    transform 0.34s cubic-bezier(0.25, 0.8, 0.3, 1),
    opacity 0.24s ease,
    filter 0.24s ease;
}

.corridor.is-running .door,
.corridor.is-bump .door {
  transform: perspective(520px) translateZ(0);
}

.corridor.is-bump .door.is-wrong {
  animation: door-recoil 0.34s cubic-bezier(0.3, 0.9, 0.3, 1) both;
}

.door:not(:disabled):hover {
  transform: translateY(-4px);
}

.door:not(:disabled):active {
  transform: translateY(-1px) scale(0.987);
}

.door:disabled {
  cursor: default;
}

.door.is-muted {
  opacity: 0.48;
  filter: saturate(0.6);
}

.door.is-open {
  z-index: 2;
}

.door.is-open :deep(.sign),
.door.is-open :deep(.qfig) {
  box-shadow:
    0 0 0 2px rgba(79, 224, 207, 0.72),
    0 0 28px rgba(79, 224, 207, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.45);
}

.door.is-wrong :deep(.sign),
.door.is-wrong :deep(.qfig) {
  opacity: 0.82;
  filter: saturate(0.7);
}

.door__stage {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5.7;
  padding: 5px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.18), transparent 45%),
    linear-gradient(160deg, #f4e2cb, #cbb08d 72%, #a78966);
  border-radius: 13px 13px 9px 9px;
  box-shadow:
    0 5px 0 rgba(7, 9, 22, 0.45),
    0 14px 20px rgba(0, 0, 0, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  perspective: 900px;
  transform-style: preserve-3d;
}

/* 门框厚度：左右两侧和底部的立体边。 */
.door__stage::after {
  position: absolute;
  inset: 0;
  z-index: -1;
  content: '';
  background: linear-gradient(160deg, #b89a72, #8a6e4e);
  border-radius: 13px 13px 9px 9px;
  transform: translateZ(-8px);
}

.door__stage::before {
  position: absolute;
  inset: 2px 2px auto;
  z-index: 3;
  height: 2px;
  content: '';
  background: rgba(255, 255, 255, 0.55);
  border-radius: 999px;
  opacity: 0.7;
}

.door.is-wrong .door__stage {
  animation: door-shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

.door__reveal {
  position: absolute;
  inset: 5px;
  z-index: 0;
  display: grid;
  overflow: hidden;
  place-items: center;
  background:
    radial-gradient(circle at 50% 40%, #fff8dd 0%, #ffd2d9 28%, #bb5d8a 64%, #2c1643 100%);
  border-radius: 8px;
}

.door__reveal-glow {
  position: absolute;
  inset: -25%;
  background: radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.88), transparent 50%);
  animation: reveal-pulse 1.1s ease-in-out infinite alternate;
}

.door__next {
  position: relative;
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  color: #3e1636;
  font-size: 24px;
  font-weight: 900;
  background: rgba(255, 255, 255, 0.68);
  border-radius: 50%;
  box-shadow: 0 8px 20px rgba(70, 18, 48, 0.25);
}

.door__toilet {
  position: relative;
  width: 88%;
  max-width: 190px;
  filter: drop-shadow(0 10px 12px rgba(50, 16, 33, 0.28));
}

.door__toilet :deep(.toilet-trophy) {
  animation: none;
  filter: none;
}

.door__leaf {
  position: absolute;
  inset: 5px;
  z-index: 1;
  display: block;
  overflow: hidden;
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.1), transparent 24% 78%, rgba(0, 0, 0, 0.17)),
    linear-gradient(166deg, #2f6062 0%, #1e484b 46%, #143235 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px 8px 6px 6px;
  box-shadow:
    inset 0 16px 24px rgba(0, 0, 0, 0.22),
    inset 0 -16px 26px rgba(0, 0, 0, 0.3),
    inset 0 0 0 1px rgba(0, 0, 0, 0.18);
  transform-origin: left center;
  backface-visibility: hidden;
  transition: transform 0.72s cubic-bezier(0.2, 0.75, 0.25, 1);
}

/* 门板厚度：开门时露出的侧面。 */
.door__leaf::after {
  position: absolute;
  top: 0;
  right: -6px;
  bottom: 0;
  width: 6px;
  content: '';
  background: linear-gradient(90deg, #1a3a3d, #0f2426);
  border-radius: 0 3px 3px 0;
  transform-origin: left center;
  transform: rotateY(90deg);
  backface-visibility: hidden;
}

.door.is-open .door__leaf {
  transform: rotateY(-74deg);
}

.door__sign {
  position: absolute;
  top: 4px;
  right: 2px;
  left: 2px;
  z-index: 2;
  display: block;
}

.door__panel {

  position: absolute;
  right: 12%;
  left: 12%;
  display: block;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.045), rgba(0, 0, 0, 0.03));
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 5px;
  box-shadow:
    inset 0 0 0 1px rgba(0, 0, 0, 0.22),
    inset 0 8px 14px rgba(0, 0, 0, 0.13);
}

.door__panel--top {
  top: 43%;
  height: 13%;
}

.door__panel--bottom {
  top: 61%;
  height: 24%;
}

.door__handle {
  position: absolute;
  top: 50%;
  right: 9%;
  z-index: 3;
  width: 13px;
  height: 13px;
  background: radial-gradient(circle at 34% 28%, #fff3c6, #e4b255 48%, #996522);
  border: 1.5px solid #6f491a;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.45);
}

.door__handle::before {
  position: absolute;
  top: -14px;
  right: 2.5px;
  width: 5px;
  height: 31px;
  content: '';
  background: linear-gradient(90deg, #e8bd6a, #b07b2f 55%, #7b511b);
  border-radius: 4px;
  box-shadow: inset 0 1px 0 rgba(255, 240, 190, 0.7);
}

.door__kick {
  position: absolute;
  right: 10%;
  bottom: 5%;
  left: 10%;
  z-index: 2;
  height: 9%;
  background: linear-gradient(180deg, rgba(247, 211, 143, 0.85), rgba(167, 115, 46, 0.85));
  border: 1px solid rgba(64, 38, 9, 0.36);
  border-radius: 3px;
  box-shadow: inset 0 1px 0 rgba(255, 245, 207, 0.55);
}

.door__stamp {
  position: absolute;
  top: 51%;
  left: 50%;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 74%;
  padding: 6px 8px;
  color: #ffe1e5;
  font-size: clamp(16px, 3vw, 21px);
  font-weight: 900;
  letter-spacing: 0.08em;
  text-align: center;
  text-shadow: 0 2px 0 rgba(45, 4, 15, 0.55);
  background: rgba(79, 12, 31, 0.84);
  border: 3px double #ffa4b1;
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.3);
  transform: translate(-50%, -50%) rotate(-7deg);
  animation: stamp-in 0.26s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}

.walker {
  position: absolute;
  bottom: 0;
  left: 50%;
  z-index: 6;
  display: block;
  width: clamp(52px, 15.5vw, 68px);
  pointer-events: none;
  filter: drop-shadow(0 6px 7px rgba(0, 0, 0, 0.22));
  transform: translateX(-50%) translateZ(0) scale(1);
  transition:
    left 0.36s cubic-bezier(0.25, 0.75, 0.25, 1),
    transform 0.24s cubic-bezier(0.25, 0.8, 0.3, 1),
    opacity 0.28s ease;
}

.walker.is-left {
  left: 25%;
}

.walker.is-right {
  left: 75%;
}

/* 冲刺时小人沿 Z 轴冲向门，同时略微放大。 */
.walker.is-running.is-left,
.walker.is-running.is-right {
  transform: translateX(-50%) translateZ(60px) scale(1.15);
}

/* 撞错弹回：先缩后退，再恢复。 */
.walker.is-bump {
  transform: translateX(-50%) translateZ(-30px) scale(0.85);
}

.walker.is-returning {
  transform: translateX(-50%) translateZ(0) scale(1);
}

.walker.is-entering {
  opacity: 0;
  transform: translateX(-50%) translateZ(120px) scale(0.6);
}

.walker__bonk {
  position: absolute;
  top: -25px;
  left: 50%;
  z-index: 2;
  padding: 2px 7px;
  color: #401521;
  font-size: clamp(11px, 2.2vw, 14px);
  font-weight: 900;
  line-height: 1.4;
  white-space: nowrap;
  background: #fff2d0;
  border: 2px solid #ffb1c5;
  border-radius: 999px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.28);
  transform: translateX(-50%) rotate(-6deg);
  animation: bonk-pop 0.42s cubic-bezier(0.2, 1.5, 0.4, 1) both;
}

.feedback {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 34px;
  padding: 10px 2px 0;
  margin: 10px 0 0;
  color: var(--tq-muted);
  font-size: 12px;
  line-height: 1.45;
  border-top: 1px dashed rgba(255, 255, 255, 0.12);
}

.feedback__dot {
  flex: none;
  width: 6px;
  height: 6px;
  background: var(--tq-faint);
  border-radius: 50%;
}

.feedback--ok {
  color: #b9f6ee;
}

.feedback--ok .feedback__dot {
  background: var(--tq-teal);
  box-shadow: 0 0 9px rgba(79, 224, 207, 0.85);
}

.feedback--bad {
  color: #ffc3cf;
}

.feedback--bad .feedback__dot {
  background: var(--tq-pink-strong);
  box-shadow: 0 0 9px rgba(255, 92, 138, 0.75);
}

/* 通关 */
.tq--reward .tq__card {
  background:
    radial-gradient(520px 300px at 50% 22%, rgba(255, 143, 182, 0.27), transparent 68%),
    linear-gradient(155deg, rgba(45, 27, 63, 0.98), rgba(18, 15, 43, 0.99) 58%, rgba(24, 19, 55, 0.99));
}

.reward {
  position: relative;
  z-index: 1;
  text-align: center;
  animation: tq-fade-up 0.45s ease both;
}

.reward__eyebrow {
  color: var(--tq-gold);
}

.reward__title {
  margin: 8px 0 0;
  color: transparent;
  font-size: clamp(36px, 6.4vw, 48px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.04em;
  background: linear-gradient(115deg, #fff4d4 0%, #ffc2d5 44%, #ff7fa9 100%);
  -webkit-background-clip: text;
  background-clip: text;
  outline: none;
  filter: drop-shadow(0 10px 22px rgba(255, 111, 153, 0.22));
}

.reward__sub {
  margin: 7px 0 0;
  color: #e3d7ee;
  font-size: 13px;
}

.reward__trophy {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(100%, 308px);
  margin: 0 auto;
  padding-top: 8px;
}

.reward__halo {
  position: absolute;
  top: 4px;
  left: 50%;
  width: 270px;
  height: 270px;
  background: radial-gradient(circle, rgba(255, 111, 162, 0.35), rgba(255, 209, 102, 0.13) 46%, transparent 70%);
  border-radius: 50%;
  filter: blur(6px);
  transform: translateX(-50%);
  animation: halo-breathe 3.6s ease-in-out infinite;
}

.reward__ring {
  position: absolute;
  top: 24px;
  left: 50%;
  width: 245px;
  height: 245px;
  border: 1px dashed rgba(255, 222, 183, 0.27);
  border-radius: 50%;
  transform: translateX(-50%);
  animation: halo-spin 26s linear infinite;
}

.reward__toilet {
  position: relative;
  z-index: 1;
  width: min(82%, 246px);
}

.reward__ribbon {
  position: relative;
  z-index: 2;
  padding: 7px 15px;
  margin-top: -18px;
  color: #351525;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.03em;
  background: linear-gradient(135deg, #ffe2b6, #ffabc5);
  border-radius: 999px;
  box-shadow:
    0 10px 18px rgba(58, 12, 38, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.reward__stats {
  display: flex;
  gap: 9px;
  justify-content: center;
  margin-top: 18px;
}

.reward__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 106px;
  padding: 9px 16px;
  background: rgba(20, 24, 49, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: 14px;
}

.reward__stat span {
  color: var(--tq-faint);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.reward__stat strong {
  color: var(--tq-ink);
  font-size: 18px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}

.reward__grade {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
  max-width: 368px;
  padding: 10px 16px;
  margin: 12px auto 0;
  background: rgba(30, 24, 42, 0.9);
  border: 1px solid rgba(255, 209, 102, 0.22);
  border-radius: 14px;
}

.reward__grade--teal {
  background: rgba(14, 37, 43, 0.9);
  border-color: rgba(79, 224, 207, 0.27);
}

.reward__grade--blue {
  background: rgba(17, 28, 54, 0.9);
  border-color: rgba(123, 170, 255, 0.28);
}

.reward__grade--plum {
  background: rgba(31, 21, 51, 0.9);
  border-color: rgba(185, 139, 255, 0.28);
}

.reward__grade-kicker {
  color: var(--tq-faint);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.reward__grade strong {
  color: #ffe9b7;
  font-size: 14px;
  font-weight: 900;
}

.reward__grade p {
  margin: 1px 0 0;
  color: var(--tq-muted);
  font-size: 11.5px;
  line-height: 1.5;
}

.reward__record {
  margin: 12px 0 0;
  color: var(--tq-faint);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.reward__record.is-new {
  color: #ffe3ac;
}

.reward__new {
  display: inline-block;
  padding: 2px 7px;
  margin-right: 5px;
  color: #39141f;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 0.04em;
  background: linear-gradient(135deg, #ffe0a4, #ff9cba);
  border-radius: 999px;
}

.reward__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  justify-content: center;
  margin-top: 18px;
}

.confetti-layer {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.confetti {
  position: absolute;
  top: -12%;
  display: block;
  opacity: 0;
  animation: confetti-fall linear infinite;
}

/* 小抄弹层 */
.help-layer,
.help-layer *,
.help-layer *::before,
.help-layer *::after {
  box-sizing: border-box;
}

.help-layer {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(4, 6, 20, 0.76);
  backdrop-filter: blur(7px);
  overscroll-behavior: contain;
}

.help-layer button:focus-visible {
  outline: 3px solid #b85676;
  outline-offset: 3px;
}

.help {
  width: min(100%, 500px);
  max-height: min(88vh, 740px);
  padding: clamp(18px, 4vw, 26px);
  overflow-y: auto;
  color: #24304b;
  background:
    radial-gradient(400px 220px at 100% 0%, rgba(255, 196, 213, 0.5), transparent 65%),
    #fff7ed;
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 24px;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.help__head {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
}

.help__eyebrow {
  color: #b3687f;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 0.16em;
}

.help__title {
  margin: 3px 0 0;
  color: #24304b;
  font-size: 25px;
  font-weight: 900;
  line-height: 1.15;
}

.help__close {
  display: grid;
  flex: none;
  width: 38px;
  height: 38px;
  padding: 0;
  place-items: center;
  color: #4b4259;
  cursor: pointer;
  background: rgba(36, 48, 75, 0.06);
  border: 1px solid rgba(36, 48, 75, 0.12);
  border-radius: 50%;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.help__close:hover {
  background: rgba(36, 48, 75, 0.12);
  transform: rotate(5deg);
}

.help__close svg {
  width: 17px;
  height: 17px;
}

.help__desc {
  margin: 8px 0 10px;
  color: #6f657e;
  font-size: 12px;
  line-height: 1.65;
}

.help__subjects {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.help__subject {
  padding: 3px 9px;
  font-size: 10px;
  font-weight: 900;
  line-height: 1.5;
  border: 1px solid transparent;
  border-radius: 999px;
}

.help__subject--biology {
  color: #267d4f;
  background: #e1f4e9;
  border-color: #b9e2ca;
}

.help__subject--physics {
  color: #2e5ca8;
  background: #e4efff;
  border-color: #bfd5f7;
}

.help__subject--social {
  color: #8a5a10;
  background: #fff0d0;
  border-color: #edd19a;
}

.help__subject--language {
  color: #5a3b9e;
  background: #efe6ff;
  border-color: #d2c0f4;
}

.help__details {
  padding-top: 10px;
  margin-top: 2px;
  border-top: 1px dashed rgba(36, 48, 75, 0.18);
}

.help__details summary {
  padding: 3px 0;
  color: #4c3e62;
  font-size: 12px;
  font-weight: 800;
  line-height: 1.5;
  cursor: pointer;
  border-radius: 6px;
}

.help__details summary:focus-visible {
  outline: 3px solid #b85676;
  outline-offset: 3px;
}

.help__details[open] summary {
  margin-bottom: 10px;
}

.help__subhead {
  margin: 14px 0 6px;
  color: #3b3450;
  font-size: 12px;
  font-weight: 900;
  line-height: 1.4;
  letter-spacing: 0.02em;
}

.help__details .help__subhead:first-of-type {
  margin-top: 4px;
}

.help__details .help__legend {
  margin-top: 8px;
}

.help__details .help__note {
  margin-top: 10px;
}

.help__rules--sign {
  margin-bottom: 0;
}

.help__legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.help__item {
  display: flex;
  gap: 9px;
  align-items: center;
  min-width: 0;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid rgba(36, 48, 75, 0.09);
  border-radius: 13px;
}

.help__icon {
  display: grid;
  flex: none;
  width: 35px;
  height: 35px;
  place-items: center;
  color: #923654;
  background: #ffe4ed;
  border-radius: 11px;
}

.help__icon :deep(.restroom-icon) {
  width: 25px;
  height: 25px;
}

.help__icon--glyph {
  color: #315579;
  font-size: 25px;
  font-weight: 800;
  line-height: 1;
  background: #e2efff;
}

.help__copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.help__copy b {
  color: #24304b;
  font-size: 12.5px;
  font-weight: 800;
  line-height: 1.3;
}

.help__copy small {
  color: #b3687f;
  font-size: 10px;
  font-weight: 700;
}

.help__item--text {
  padding: 10px 12px;
}

.help__item--wide {
  grid-column: 1 / -1;
}

.help__item--text .help__copy b {
  font-size: 11px;
  letter-spacing: 0.02em;
}

.help__note {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  margin-top: 12px;
  color: #6f4b24;
  font-size: 11px;
  line-height: 1.55;
  background: #fff0cb;
  border: 1px solid #f1d498;
  border-radius: 12px;
}

.help__note strong {
  color: #70430f;
  font-size: 12px;
}

.help__rules {
  padding: 0;
  margin: 12px 0 14px;
  list-style: none;
}

.help__rules li {
  position: relative;
  padding-left: 14px;
  margin-top: 5px;
  color: #5e5870;
  font-size: 11.5px;
  line-height: 1.55;
}

.help__rules li::before {
  position: absolute;
  top: 0.62em;
  left: 2px;
  width: 4px;
  height: 4px;
  content: '';
  background: #e36f94;
  border-radius: 50%;
}

.help-layer .btn--primary {
  min-height: 44px;
  color: #2a0b19;
}

.help-sheet-enter-active,
.help-sheet-leave-active {
  transition: opacity 0.22s ease;
}

.help-sheet-enter-active .help,
.help-sheet-leave-active .help {
  transition:
    transform 0.24s ease,
    opacity 0.24s ease;
}

.help-sheet-enter-from,
.help-sheet-leave-to {
  opacity: 0;
}

.help-sheet-enter-from .help,
.help-sheet-leave-to .help {
  opacity: 0;
  transform: translateY(12px) scale(0.97);
}

@keyframes tq-fade-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes tq-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes door-bob {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: 0 -7px;
  }
}

@keyframes spark-pulse {
  0%,
  100% {
    opacity: 0.45;
    transform: scale(0.85) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.12) rotate(16deg);
  }
}

@keyframes door-shake {
  10%,
  90% {
    transform: translateX(-2px);
  }
  20%,
  80% {
    transform: translateX(4px);
  }
  30%,
  50%,
  70% {
    transform: translateX(-6px);
  }
  40%,
  60% {
    transform: translateX(6px);
  }
}

@keyframes stamp-in {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(-7deg) scale(1.6);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(-7deg) scale(1);
  }
}

@keyframes bonk-pop {
  from {
    opacity: 0;
    transform: translate(-50%, 7px) rotate(-6deg) scale(0.55);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0) rotate(-6deg) scale(1);
  }
}

@keyframes reveal-pulse {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 1;
  }
}

@keyframes halo-breathe {
  0%,
  100% {
    opacity: 0.75;
    transform: translateX(-50%) scale(0.95);
  }
  50% {
    opacity: 1;
    transform: translateX(-50%) scale(1.05);
  }
}

@keyframes halo-spin {
  to {
    transform: translateX(-50%) rotate(360deg);
  }
}

@keyframes confetti-fall {
  0% {
    opacity: 0;
    transform: translate3d(0, -30px, 0) rotate(0deg);
  }
  8% {
    opacity: 1;
  }
  100% {
    opacity: 0.9;
    transform: translate3d(var(--confetti-drift), 760px, 0) rotate(var(--confetti-spin));
  }
}

@media (max-width: 720px) {
  .intro {
    grid-template-columns: 1fr;
    gap: 18px;
    min-height: 0;
  }

  .intro__art {
    order: -1;
    min-height: 190px;
    max-height: 220px;
  }

  .intro__door {
    bottom: 8%;
    width: 58px;
    height: 108px;
    border-width: 2.5px;
  }

  .intro__door span {
    width: 31px;
    height: 31px;
    font-size: 19px;
  }

  .intro__trophy {
    top: 46%;
    width: 48%;
    max-width: 152px;
  }

  .intro__art {
    max-width: 100%;
  }
}

@media (max-width: 520px) {
  .tq {
    padding-right: 12px;
    padding-left: 12px;
  }

  .tq__card {
    border-radius: 24px;
  }

  .intro__title {
    font-size: clamp(40px, 12vw, 52px);
  }

  .intro__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .intro__actions .btn {
    width: 100%;
  }

  .intro__record {
    text-align: center;
  }

  .round__head {
    gap: 8px;
  }

  .round__title {
    font-size: 22px;
  }

  .round__prompt {
    font-size: 12px;
  }

  .round__eyebrow {
    font-size: 8.5px;
    letter-spacing: 0.1em;
  }

  .notice {
    gap: 6px;
    padding: 9px 15px;
  }

  .notice__pin--l {
    left: 12px;
  }

  .notice__pin--r {
    right: 12px;
  }

  .notice__text {
    font-size: 11px;
  }

  .hud__level {
    font-size: 10px;
  }

  .hud__stat {
    padding: 3px 7px;
    font-size: 9.5px;
  }

  .hud__stat b {
    font-size: 11px;
  }

  .doors {
    gap: 10px;
  }

  .feedback {
    min-height: 40px;
    font-size: 11.5px;
  }

  .reward__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .reward__actions .btn {
    width: 100%;
  }

  .reward__stat {
    min-width: 92px;
    padding: 8px 12px;
  }

  .reward__stat strong {
    font-size: 16px;
  }

  .help-layer {
    align-items: flex-end;
    padding: 10px;
  }

  .help {
    width: 100%;
    max-height: 88svh;
    padding: 18px;
    border-radius: 22px;
  }

  .help__legend {
    gap: 6px;
  }

  .help__item {
    padding: 7px 8px;
  }

  .help__copy b {
    font-size: 11px;
  }

  .help__icon {
    width: 31px;
    height: 31px;
  }

  .help__icon :deep(.restroom-icon) {
    width: 22px;
    height: 22px;
  }

  .help__icon--glyph {
    font-size: 22px;
  }

  .help__item--text .help__copy b {
    font-size: 10px;
  }
}

@media (max-width: 360px) {
  .tq__card {
    padding: 15px;
  }

  .tq__brand {
    font-size: 11px;
  }

  .intro__title {
    font-size: 38px;
  }

  .intro__lead {
    font-size: 12px;
  }

  .doors {
    gap: 8px;
  }

  .door__handle {
    right: 6%;
  }

  .notice {
    padding: 8px 13px;
  }

  .notice__label {
    font-size: 8px;
  }

  .notice__text {
    font-size: 10.5px;
  }

  .round__hint {
    font-size: 11px;
  }

  .help {
    padding: 16px;
  }

  .help__legend {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tq *,
  .tq *::before,
  .tq *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }

  .confetti-layer {
    display: none;
  }

  .help-sheet-enter-active,
  .help-sheet-leave-active,
  .help-sheet-enter-active .help,
  .help-sheet-leave-active .help {
    transition-duration: 0.01ms !important;
  }
}
</style>
