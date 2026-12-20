// .vitepress/theme/index.ts
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { createMermaidRenderer } from 'vitepress-mermaid-renderer'
import GitTimeline from './components/GitTimeline.vue'
import TagsPage from './components/TagsPage.vue'
import ToTop from './components/ToTop.vue'
import ExportPdf from './components/ExportPdf.vue'
import RangeJt from './components/RangeJt.vue'
import HeroIcon from './components/HeroIcon.vue'
import GameZone from './components/games/GameZone.vue'
import ToiletQuest from './components/games/ToiletQuest.vue'
import PostStats from './components/PostStats.vue'
import PostComments from './components/PostComments.vue'
import './custom.css'

// 只需添加以下一行代码，引入时间线样式
import "vitepress-markdown-timeline/dist/theme/index.css";

import { h, nextTick, watch } from 'vue'

export default {
  extends: DefaultTheme,
  Layout() {
    const { isDark } = useData()

    const initMermaid = () => {
      createMermaidRenderer({
        theme: isDark.value ? 'dark' : 'default',
      })
    }

    nextTick(() => initMermaid())
    watch(() => isDark.value, () => initMermaid())

    return h(DefaultTheme.Layout, null, {
      'layout-bottom': () => h('div', [h(ToTop), h(ExportPdf)]), // 注入到底部插槽
      'home-hero-before': () => h(HeroIcon), // 替换首页 Hero 图片
      'doc-after': () => h('div', { class: 'post-engagement' }, [h(PostStats), h(PostComments)])
    })
  },
  enhanceApp({ app }) {
    // 注册自定义全局组件
    app.component('GitTimeline',GitTimeline);
    app.component("RandomJiTiao", RangeJt); // 标签页 
    app.component("TagsPage", TagsPage); // 标签页 
    app.component("GameZone", GameZone); // 小游戏专区
    app.component("ToiletQuest", ToiletQuest); // 找到女厕所
  }
} satisfies Theme