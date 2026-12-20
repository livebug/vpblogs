<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { useEngagement } from '../utils/engagement'

interface StatsResponse {
  views: number
  likes: number
  liked: boolean
}

const VISITOR_STORAGE_KEY = 'vpblogs:stats:visitor'

const { theme } = useData()
const target = useEngagement()

const apiBase = computed(() => {
  const value = (theme.value as Record<string, any>).stats?.apiBase
  return typeof value === 'string' ? value.replace(/\/+$/, '') : ''
})
const show = computed(() => target.value.statsEnabled && apiBase.value !== '')

const mounted = ref(false)
const loading = ref(false)
const stats = ref<StatsResponse | null>(null)
const loadError = ref('')
const viewError = ref('')
const likeError = ref('')
const likePending = ref(false)

let visitorId = ''
let controller: AbortController | null = null
let likeSequence = 0

function getVisitorId(): string {
  if (visitorId) return visitorId
  try {
    const stored = window.localStorage.getItem(VISITOR_STORAGE_KEY)
    if (stored) {
      visitorId = stored
    } else {
      visitorId = crypto.randomUUID()
      window.localStorage.setItem(VISITOR_STORAGE_KEY, visitorId)
    }
  } catch {
    visitorId = crypto.randomUUID()
  }
  return visitorId
}

async function requestStats(path: string, init: RequestInit): Promise<StatsResponse> {
  const response = await fetch(`${apiBase.value}${path}`, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      'X-Visitor-Id': getVisitorId(),
    },
  })

  let payload: any = null
  try {
    payload = await response.json()
  } catch {
    // 交给下面的状态码/结构校验处理
  }

  if (!response.ok || !payload || typeof payload.views !== 'number') {
    throw new Error(payload?.error?.code ?? `HTTP ${response.status}`)
  }
  return { views: payload.views, likes: payload.likes, liked: payload.liked }
}

async function loadPage(): Promise<void> {
  controller?.abort()
  const current = new AbortController()
  controller = current
  const key = target.value.key
  const signal = current.signal

  loading.value = true
  stats.value = null
  loadError.value = ''
  viewError.value = ''
  likeError.value = ''
  likeSequence += 1
  likePending.value = false

  if (!show.value) {
    loading.value = false
    return
  }

  try {
    const initial = await requestStats(`/api/stats?key=${encodeURIComponent(key)}`, { signal })
    if (signal.aborted) return
    stats.value = initial
    loading.value = false

    try {
      const updated = await requestStats('/api/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
        signal,
      })
      if (!signal.aborted && target.value.key === key) stats.value = updated
    } catch {
      if (!signal.aborted) viewError.value = '浏览计数更新失败'
    }
  } catch {
    if (signal.aborted) return
    loading.value = false
    stats.value = null
    loadError.value = '统计暂不可用'
  }
}

async function toggleLike(): Promise<void> {
  if (!stats.value || likePending.value) return

  const key = target.value.key
  const sequence = ++likeSequence
  const previous = { ...stats.value }
  const nextLiked = !previous.liked
  stats.value = {
    ...previous,
    liked: nextLiked,
    likes: Math.max(0, previous.likes + (nextLiked ? 1 : -1)),
  }
  likePending.value = true
  likeError.value = ''

  try {
    const updated = await requestStats('/api/like', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, liked: nextLiked }),
    })
    if (sequence === likeSequence && target.value.key === key) stats.value = updated
  } catch {
    if (sequence === likeSequence && target.value.key === key) {
      stats.value = previous
      likeError.value = '点赞失败，请稍后重试'
    }
  } finally {
    if (sequence === likeSequence) likePending.value = false
  }
}

onMounted(() => {
  mounted.value = true
  void loadPage()
})

onBeforeUnmount(() => controller?.abort())

watch(
  () => [target.value.key, show.value, apiBase.value] as const,
  () => {
    if (mounted.value) void loadPage()
  },
)
</script>

<template>
  <div v-if="show" class="post-stats">
    <template v-if="!mounted || loading">
      <span class="post-stats__muted">阅读 · 点赞 ···</span>
    </template>
    <template v-else-if="loadError">
      <span class="post-stats__muted">{{ loadError }}</span>
    </template>
    <template v-else-if="stats">
      <span class="post-stats__item">阅读 {{ stats.views }}</span>
      <span class="post-stats__dot" aria-hidden="true">·</span>
      <button
        type="button"
        class="post-stats__like"
        :class="{ 'is-liked': stats.liked }"
        :aria-pressed="stats.liked"
        :disabled="likePending"
        @click="toggleLike"
      >
        <span class="post-stats__heart" aria-hidden="true">{{ stats.liked ? '♥' : '♡' }}</span>
        点赞 {{ stats.likes }}
      </button>
      <span v-if="likeError" class="post-stats__error">{{ likeError }}</span>
      <span v-if="viewError" class="post-stats__error">{{ viewError }}</span>
    </template>
  </div>
</template>

<style scoped>
.post-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  margin-top: 48px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.post-stats__muted,
.post-stats__dot {
  color: var(--vp-c-text-3);
}

.post-stats__item {
  white-space: nowrap;
}

.post-stats__like {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font: inherit;
  line-height: 1.5;
  cursor: pointer;
  transition:
    color 0.2s,
    border-color 0.2s,
    background-color 0.2s;
}

.post-stats__like:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.post-stats__like:focus-visible {
  outline: 2px solid var(--vp-c-brand-2);
  outline-offset: 2px;
}

.post-stats__like:disabled {
  opacity: 0.6;
  cursor: default;
}

.post-stats__like.is-liked {
  border-color: rgba(225, 29, 72, 0.4);
  background: rgba(225, 29, 72, 0.08);
  color: #e11d48;
}

.post-stats__heart {
  line-height: 1;
}

.post-stats__error {
  color: var(--vp-c-danger-1, #dc2626);
  font-size: 12px;
}
</style>
