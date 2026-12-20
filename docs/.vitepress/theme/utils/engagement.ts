import { computed } from 'vue'
import { useData } from 'vitepress'

// 与 stats-worker/src/index.js 的 ARTICLE_KEY_RE 保持一致
const ARTICLE_RE = /^(?:learn|note|think|write|regwatch)\/.+\.md$/

function isExplicitlyFalse(value: unknown): boolean {
  return value === false || value === 'false'
}

export function isArticlePath(relativePath: string): boolean {
  return ARTICLE_RE.test(relativePath) && !/(^|\/)index\.md$/.test(relativePath)
}

export function useEngagement() {
  const { page, frontmatter } = useData()

  return computed(() => {
    const relativePath = (page.value.relativePath ?? '').replace(/\\/g, '/')
    const isArticle = isArticlePath(relativePath)
    const override = frontmatter.value.pageKey

    return {
      isArticle,
      // 评论与统计共用同一个稳定 key；可用 frontmatter.pageKey 锁定旧值
      key:
        typeof override === 'string' && override.trim()
          ? override.trim().replace(/\\/g, '/')
          : relativePath,
      commentsEnabled: isArticle && !isExplicitlyFalse(frontmatter.value.comments),
      statsEnabled: isArticle && !isExplicitlyFalse(frontmatter.value.stats),
    }
  })
}
