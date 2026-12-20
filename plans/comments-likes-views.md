# 博客评论 + 阅读/点赞统计改造方案

> **结论**：评论用 **giscus**（GitHub Discussions，Issue 式交互）；统计用 **Cloudflare Worker + D1**。站点保持纯静态，构建产物中不放任何 GitHub Token；评论登录由 giscus App 完成，匿名计数由 Worker 完成。

已核实（2026-12-20）：`livebug/vpblogs` 为 public 仓库，Issues、Discussions 均已开启；站点是 VitePress + GitHub Pages，`base=/vpblogs/`；改造前没有评论与计数组件。

![架构图](./comments-likes-views-architecture.svg)

## 1. 选型

### 评论

| 方案 | 存储 | 评论形态 | 匿名评论 | 结论 |
|---|---|---|---|---|
| **giscus** | GitHub Discussions | Markdown、嵌套回复、reaction、主题跟随 | 否（GitHub 登录） | **推荐**：维护活跃，交互最接近 Issue |
| utterances | GitHub Issues | 平铺评论 | 否（GitHub 登录） | 备选：必须严格落在 Issues 时换它，前端契约不变 |
| Waline / Twikoo | 自建服务 + 数据库 | 独立评论区 | 是 | 只有"必须允许匿名评论"才选；多一套服务端 |
| 自建 GitHub Issues API | Issues | 自定义 | 否 | 要代理 GitHub Token，不推荐 |

> 这里的 "Issue 那种" 指 **GitHub 账户登录、Markdown、回复、reaction** 的评论体验。giscus 落在 Discussions，不落在 Issues；如果必须使用 Issues，直接选用 utterances，不要自建。

### 统计

| 方案 | 依赖 | 结论 |
|---|---|---|
| **Cloudflare Worker + D1** | Cloudflare 账号、一次部署 | **推荐**：免费额度足够、无免费项目休眠、SQL 去重方便、代码和站点同仓库 |
| Supabase | 项目 + RLS | 备选：免费项目长期不活跃会暂停，且引入第二个平台 |
| Busuanzi | 无 | 拒绝：只能看浏览量，没有点赞；可靠性和数据归属不可控 |
| 纯 localStorage | 无 | 拒绝：只是个人浏览器计数，不是全站统计 |
| GitHub Issues/Discussions 当计数器 | 需要代理 Token | 拒绝：API 限流、并发计数脆弱、容易被刷 |

## 2. 统一页面标识

```ts
pageKey = page.frontmatter.pageKey ?? page.relativePath
// 例：think/AI范式/2026-12-20-ai-era-code-and-architecture.md
```

| 规则 | 说明 |
|---|---|
| 评论与统计共用 `pageKey` | giscus 用 `mapping: 'specific'` + `term: pageKey`；统计用 `key=pageKey` |
| 不用 `pathname` / `title` 做映射 | 换域名、换 `base`、改标题都会断；`relativePath` 只在文件改名/移动时变 |
| 改名要保数据 | 移动文件前在 frontmatter 写 `pageKey: <旧值>`，讨论和统计不断开 |
| 只对文章页启用 | 默认匹配 `^(learn|note|think|write|regwatch)/.+\.md$` 且文件名不是 `index.md`；`note` 下的布局页（layout: home）不会渲染 `doc-after`，不受影响 |
| 页面级开关 | frontmatter `comments: false` 关评论，`stats: false` 关统计；两套能力互不影响 |

## 3. 评论

GitHub 侧的前置设置：

1. 仓库开启 **Discussions**。
2. 安装 [giscus App](https://github.com/apps/giscus)，只授权 `livebug/vpblogs`。
3. 使用仓库已有的 **Announcements** 分类（Announcement 类型，只有维护者和 giscus bot 能建新讨论）。若以后创建独立的 `Comments` 分类，只换 `category` / `categoryId` 两个值。
4. `repoId`、`categoryId` 是公开 ID，不是密钥；当前已写入站点配置。

`docs/.vitepress/config.mts` 的 `themeConfig`：

```ts
comments: {
  provider: 'giscus',
  repo: 'livebug/vpblogs',
  repoId: 'R_kgDONo7_9Q',
  category: 'Announcements',
  categoryId: 'DIC_kwDONo7_9c4DN65t',
  mapping: 'specific',
  strict: '1',
  reactionsEnabled: '1',
  inputPosition: 'top',
  lightTheme: 'light',
  darkTheme: 'dark',
  lang: 'zh-CN',
  loading: 'lazy',
}
```

前端实现要点：

| 点 | 做法 |
|---|---|
| 依赖 | `@giscus/vue`（官方组件；props 变化通过 `postMessage` 同步，不重载 iframe） |
| 路由切换 | `:key="pageKey"` 重建实例；`term` 始终等于 `pageKey` |
| 暗色模式 | `:theme="isDark ? 'dark' : 'light'"`，跟随现有 `useData().isDark` |
| 挂载位置 | 主题 Layout 的 `doc-after` 插槽，放在文章与翻页链接之后 |
| 非文章页 | 组件内部判定，不渲染容器、不加载 iframe |
| 审核 | 直接在 GitHub Discussions 里回复、隐藏、锁定、删除 |

## 4. 统计

```mermaid
sequenceDiagram
    autonumber
    participant B as 浏览器
    participant W as Worker
    participant D as D1
    participant G as giscus / GitHub

    Note over B: pageKey = frontmatter.pageKey ?? relativePath

    par 评论
        B->>G: 加载 giscus（term = pageKey）
        G-->>B: 评论 / 回复 / reactions
    and 统计
        B->>W: GET /api/stats?key=...
        W->>D: 查 views、likes、liked
        D-->>W: 结果
        W-->>B: { views, likes, liked }
        B->>W: POST /api/view（X-Visitor-Id）
        W->>D: 该访客当天首次才 views + 1
        W-->>B: 最新统计
    end

    B->>W: PUT /api/like { key, liked: true }
    W->>D: 写入 / 删除 page_likes
    W-->>B: 最新统计
```

### 4.1 HTTP 契约

所有请求带 `X-Visitor-Id` 请求头（可选；没有时只读，不能点赞/记阅读）。响应统一是：

```json
{ "key": "think/...md", "views": 123, "likes": 7, "liked": false }
```

| 方法 | 路径 | 请求 | 行为 |
|---|---|---|---|
| `GET` | `/api/stats?key=<pageKey>` | 无 body | 读取；无记录时返回全 0；`liked` 按访客判断 |
| `POST` | `/api/view` | `{ "key": "..." }` | 同一访客、同一篇文章、同一自然日（Asia/Shanghai）最多 `views + 1`；重复请求幂等 |
| `PUT` | `/api/like` | `{ "key": "...", "liked": true \| false }` | 设置"当前访客是否已赞"，幂等；重复 `true` 不增加 |
| `OPTIONS` | 任意 `/api/*` | 无 | CORS 预检 |

错误：`400 INVALID_KEY / INVALID_BODY / INVALID_VISITOR`、`403 FORBIDDEN_ORIGIN`、`404 NOT_FOUND`、`405 METHOD_NOT_ALLOWED`、`413 PAYLOAD_TOO_LARGE`、`500 INTERNAL / WORKER_MISCONFIGURED`。错误响应体 `{ "error": { "code": "...", "message": "..." } }`。

### 4.2 D1 表结构

```sql
CREATE TABLE IF NOT EXISTS page_stats (
  key        TEXT PRIMARY KEY,
  views      INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS page_views (
  key          TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  day          TEXT NOT NULL,          -- YYYY-MM-DD，Asia/Shanghai
  created_at   TEXT NOT NULL,
  PRIMARY KEY (key, visitor_hash, day)
);

CREATE TABLE IF NOT EXISTS page_likes (
  key          TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  PRIMARY KEY (key, visitor_hash)
);
```

- `likes` **不存冗余列**，直接从 `page_likes` 计数，避免计数漂移；`liked` 由是否存在当前访客的行决定。
- 计数走 D1 batch/事务：先 `INSERT OR IGNORE` 去重行；只有确实插入时（`meta.changes > 0`）才 `INSERT OR IGNORE page_stats` 并 `UPDATE page_stats SET views = views + 1`；点赞同理。`page_stats` 行不存在时不会更新到任何行，必须显式补行。
- 不用 D1 触发器，去重和权限都在 Worker 里显式处理。

### 4.3 访客与安全

| 项 | 做法 |
|---|---|
| 访客标识 | 浏览器首次生成 `crypto.randomUUID()`，存 `localStorage`；无 Cookie、不采集 IP 入库 |
| 入库形态 | `visitor_hash = HMAC-SHA256(secret, pageKey + ":" + visitorId)`，只存哈希；密钥用 `wrangler secret put` |
| 阅读口径 | **每位访客每篇文章每天最多计 1 次**；跨天再计，不追求严格 UV |
| 点赞口径 | 每篇文章每位访客 1 次，可取消；跨设备/清缓存后可再次点赞 |
| 防滥用 | 校验 Origin 白名单、`key` 属于文章路径且不含 `..`、限制 body 大小；Cloudflare 侧配限流规则 |
| 能力边界 | CORS 不是安全边界；匿名点赞可被刷，统计只作展示，不做奖励/排名依据 |
| 失败表现 | 统计接口失败显示"统计暂不可用"，不显示 0；点赞失败回滚按钮并提示 |

## 5. 前端接入

| 文件 | 改动 |
|---|---|
| `docs/.vitepress/config.mts` | `themeConfig.comments`、`themeConfig.stats.apiBase`（如 `https://stats.livebug.dev`） |
| `docs/.vitepress/theme/index.ts` | 注册 `PostStats`、`PostComments`；Layout 增加 `doc-after` 插槽 |
| `docs/.vitepress/theme/components/PostComments.vue` | 只有文章页挂载 giscus |
| `docs/.vitepress/theme/components/PostStats.vue` | 阅读数、点赞按钮、错误/加载态 |
| `docs/.vitepress/theme/utils/engagement.ts` | `pageKey` 解析、文章页判定、两份 frontmatter 开关 |
| `stats-worker/` | Worker 源码、`wrangler.jsonc`、D1 迁移 SQL |
| `package.json` | 增加 `@giscus/vue`；`wrangler` 作为开发依赖；`stats:*` 脚本 |

交互约束：

- SSR 阶段不发统计请求；`onMounted` 后读取，避免构建期间访问 Worker。
- 路由变化时按新的 `pageKey` 重新取数；用 `AbortController` 丢弃过期响应。
- giscus 懒加载，不阻塞首屏；容器给出稳定最小高度，避免布局抖动。
- 统计条放在评论区上方；点赞按钮使用 `aria-pressed`，键盘可操作。
- `stats.apiBase` 为空时，整个统计组件不渲染（未配置也能正常构建/预览）。

## 6. 部署与外部前置

| 步骤 | 谁 | 内容 |
|---|---|---|
| 1 | 人（GitHub） | 开启 Discussions；安装 giscus App；使用 `Announcements` 分类（独立 `Comments` 分类可选） |
| 2 | 人（Cloudflare） | 建 D1 数据库；登录 Wrangler；如需大陆可访问，给 Worker 绑一个托管在 Cloudflare 的自定义子域名 |
| 3 | 代码 | Worker、迁移、前端组件、配置 |
| 4 | 命令 | `pnpm stats:migrate`、`wrangler secret put VISITOR_HASH_SECRET`、`pnpm stats:deploy` |
| 5 | 现有 CI | GitHub Actions 继续只构建/发布 `docs/.vitepress/dist`；构建时通过 `STATS_API_BASE` 传入统计接口地址 |

建议给 Worker 绑自定义子域名（例如 `stats.livebug.dev`），不要只依赖 `*.workers.dev`：大陆网络下后者已被实际验证不可达（本机 TLS 握手失败，DNS 被污染）。Worker 不可用时页面照常阅读，只影响统计显示。

脚本入口：

```json
{
  "stats:dev": "wrangler d1 migrations apply vpblogs-stats --local --persist-to .temp/stats-dev --config stats-worker/wrangler.jsonc --force && wrangler dev --config stats-worker/wrangler.jsonc --local --port 8787 --persist-to .temp/stats-dev --var VISITOR_HASH_SECRET:dev-only-secret",
  "stats:migrate": "wrangler d1 migrations apply vpblogs-stats --remote --config stats-worker/wrangler.jsonc --force",
  "stats:migrate:local": "wrangler d1 migrations apply vpblogs-stats --local --persist-to .temp/stats-dev --config stats-worker/wrangler.jsonc --force",
  "stats:deploy": "wrangler deploy --config stats-worker/wrangler.jsonc",
  "stats:test": "node scripts/test-stats.mjs"
}
```

## 7. 验收

| # | 验收项 | 期望 |
|---|---|---|
| 1 | 构建 | `pnpm docs:build` 通过；首页、标签、时间线、游戏页不加载 giscus、不请求统计 |
| 2 | 评论首条 | 文章页发评论后，GitHub Discussions 生成对应讨论，标题/映射为 `pageKey` |
| 3 | 评论路由 | SPA 切到另一篇文章，评论区切换到另一条讨论；旧 iframe/脚本已销毁 |
| 4 | 评论主题 | 切换暗色模式，评论区主题同步，无需刷新 |
| 5 | 阅读计数 | 同一访客当天重复刷新只 +1；换访客或换天再 +1 |
| 6 | 点赞幂等 | 连续 `PUT liked:true` 只计 1 次；`liked:false` 归零；响应中 `liked` 正确 |
| 7 | 参数校验 | 非文章路径、超长 key、含 `..` → 400；非白名单 Origin 无 CORS 头 |
| 8 | 失败兜底 | 停掉 Worker 后页面正常展示，统计显示"统计暂不可用"，评论区可用 |
| 9 | 隐私 | D1 中无原始 `visitorId`、无 IP；只有 `visitor_hash` |
| 10 | 性能 | 首屏不等待评论/统计；统计请求失败不产生未捕获异常 |

其中 5–7 由 `pnpm stats:test` 对本地 Worker + 本地 D1 自动回归；1 由现有构建命令覆盖；2–4、8 需在 `pnpm docs:preview` 下人工确认。

## 8. 实施顺序

| 阶段 | 内容 | 说明 |
|---|---|---|
| P0 评论 | 开启 Discussions、装 giscus App、加 `PostComments.vue` | 外部依赖最少，先让评论上线；统计稍后接 |
| P1 统计 | Worker + D1 + 契约测试 + `PostStats.vue` | 一次把去重、幂等、失败态做对 |
| P2 加固 | Cloudflare 限流、旧 `page_views` 定期清理、列表页批量计数 | 有真实流量后再做，不提前堆 |

## 9. 风险与边界

| 风险 | 影响 | 处理 |
|---|---|---|
| 评论必须 GitHub 登录 | 没有 GitHub 账户的读者不能直接评论 | 接受；必须匿名才换 Waline/Twikoo，方案会变 |
| 匿名点赞可刷 | 数字只具参考性 | 不拿来发奖励；必要时加限流或改 GitHub reaction |
| `*.workers.dev` 在大陆被 DNS 污染/TLS 拦截 | 统计不显示 | 当前已实测失败；给 Worker 绑托管在 Cloudflare 的自定义域名，或另接一个大陆可访问的中转；失败时降级为"统计暂不可用" |
| 改文件名/路径 | 评论、统计与旧数据断开 | 改名之前先写 `pageKey` 保留旧值 |
| giscus / GitHub 不可用 | 评论区加载失败 | 评论与正文解耦，不影响阅读；不设硬超时依赖 |
| D1 行数增长 | 浏览量去重行随访客数增长 | 个人博客量级可忽略；P2 再加按日清理 |
| 引入第三方 | 隐私和可用性依赖 GitHub / Cloudflare | 不把任何 Token 打进站点；评论内容归 GitHub，统计归自己 D1 |

明确不做：匿名评论、自建评论数据库、全站会话级 PV/UV 分析、文章列表页实时展示计数（P2 可选）。

## 10. 实施记录（2026-12-20）

| 项 | 状态 |
|---|---|
| GitHub | Discussions 已开启；giscus 使用仓库现有的 `Announcements` 分类（独立 `Comments` 分类未创建）；giscus App 按你的确认已安装，待首条真实评论验证 |
| Worker | 已部署 `https://vpblogs-stats.livebug.workers.dev`；D1 绑定 `vpblogs-stats`；`VISITOR_HASH_SECRET` 已设置 |
| D1 | 库 `vpblogs-stats` 已建（APAC），迁移 `0001_init.sql` 已应用 |
| 站点 | `PostStats` / `PostComments` 已接入 `doc-after`；本地预览验证了评论加载、阅读 +1、点赞、SPA 路由切换、暗色主题切换 |
| 验收 | `pnpm stats:test` 6/6 通过；`pnpm docs:build` 通过 |
| 上线状态 | 2026-12-20 已按 `workers.dev` 方案提交并上线，GitHub Pages 部署成功；评论可用。`*.workers.dev` 在本机大陆网络 TLS 握手失败，大陆读者会看到“统计暂不可用”；后续可绑定 Cloudflare 自定义域名或增加大陆可达中转 |
