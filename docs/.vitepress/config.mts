import { defineConfig } from 'vitepress'
import { withSidebar } from 'vitepress-sidebar';
import { VitePressSidebarOptions } from 'vitepress-sidebar/types';
import timelinePlugin from 'vitepress-markdown-timeline';

// 生产值在部署 Worker 后固定下来；本地联调可用环境变量覆盖
const statsApiBase = process.env.STATS_API_BASE ?? '';

const vitePressOptions = {
  // VitePress's options here...
  base: '/vpblogs/',
  title: "Livebug's Space",
  description: "学习、心得、记录、随笔",
  lastUpdated: true,
  markdown: {
    config: (md: any) => {
      md.use(timelinePlugin);
    }
  },
  vite: { 
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' },
      { text: 'About', link: '/note/about' },
      { text: 'Tags', link: '/note/tags' },
      { text: 'Timeline', link: '/note/timeline' },
      { text: '监管周报', link: '/regwatch/' },
      { text: '游戏', link: '/games/' }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/livebug' }
    ],
    outline: {
      level:[2,4]
    }
    ,commitRepoUrl: 'https://github.com/livebug/vpblogs/',
    comments: {
      provider: 'giscus',
      repo: 'livebug/vpblogs',
      repoId: 'R_kgDONo7_9Q',
      category: 'Announcements',
      categoryId: 'DIC_kwDONo7_9c4DN65t',
      mapping: 'specific',
      strict: '1',
      reactionsEnabled: '1',
      emitMetadata: '0',
      inputPosition: 'top',
      lightTheme: 'light',
      darkTheme: 'dark',
      lang: 'zh-CN',
      loading: 'lazy',
    },
    stats: {
      apiBase: statsApiBase,
    },
  },
};

function f1() {
  // 每个文章主题的页面
  let res: VitePressSidebarOptions[] = [];
  let menus = ['learn', 'note', 'think', 'write', 'regwatch']
  for (const name of menus) {
    let subMenu: VitePressSidebarOptions = {
      documentRootPath: 'docs',
      scanStartPath: `${name}`,
      basePath: `/${name}/`,
      resolvePath: `/${name}/`,
      sortMenusByFileDatePrefix: true,
      sortMenusOrderByDescending: true,

      collapsed: false,
      capitalizeFirst: true,
      // ============ [ GETTING MENU TITLE ] ============
      useTitleFromFileHeading: true,
      useTitleFromFrontmatter: true,
      useFolderLinkFromIndexFile: true,
      useFolderTitleFromIndexFile: true,
      frontmatterTitleFieldName: 'title',
      // ============ [ GETTING MENU LINK ] ============
      // useFolderLinkFromSameNameSubFile: true,
      // folderLinkNotIncludesFileName: true,
      excludeFilesByFrontmatterFieldName: 'exclude'
    }
    res.push(subMenu)
  }
  return res;
}

const vitePressSidebarOptions_: VitePressSidebarOptions[] = [...f1(),
{
  // 全部的展示页面 
  // VitePress Sidebar's options here...
  documentRootPath: 'docs',
  resolvePath: `/`,
  collapsed: false,
  capitalizeFirst: true,
  // ============ [ GETTING MENU TITLE ] ============
  useTitleFromFileHeading: true,
  useTitleFromFrontmatter: true,
  useFolderLinkFromIndexFile: true,
  useFolderTitleFromIndexFile: true,
  frontmatterTitleFieldName: 'title',
  // ============ [ GETTING MENU LINK ] ============
  // useFolderLinkFromSameNameSubFile: true,
  // folderLinkNotIncludesFileName: true,
  excludeFilesByFrontmatterFieldName: 'exclude'
}
];

// https://vitepress.dev/reference/site-config

export default defineConfig(withSidebar(vitePressOptions, vitePressSidebarOptions_))
