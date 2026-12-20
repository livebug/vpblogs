<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import Giscus from '@giscus/vue'
import { useEngagement } from '../utils/engagement'

const { theme, isDark } = useData()
const target = useEngagement()

const config = computed<Record<string, any> | null>(() => {
  const comments = (theme.value as Record<string, any>).comments
  if (!comments || comments.provider !== 'giscus') return null
  if (!comments.repo || !comments.repoId || !comments.category || !comments.categoryId) return null
  return comments
})

const show = computed(() => target.value.commentsEnabled && config.value !== null)
</script>

<template>
  <section v-if="show" class="post-comments">
    <h2 class="post-comments__title">评论</h2>
    <Giscus
      :key="target.key"
      :repo="config.repo"
      :repo-id="config.repoId"
      :category="config.category"
      :category-id="config.categoryId"
      :mapping="config.mapping ?? 'specific'"
      :term="target.key"
      :strict="config.strict ?? '1'"
      :reactions-enabled="config.reactionsEnabled ?? '1'"
      :emit-metadata="config.emitMetadata ?? '0'"
      :input-position="config.inputPosition ?? 'top'"
      :theme="isDark ? (config.darkTheme ?? 'dark') : (config.lightTheme ?? 'light')"
      :lang="config.lang ?? 'zh-CN'"
      :loading="config.loading ?? 'lazy'"
    />
  </section>
</template>

<style scoped>
.post-comments {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--vp-c-divider);
}

.post-comments__title {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.post-comments :deep(giscus-widget) {
  display: block;
  width: 100%;
}
</style>
