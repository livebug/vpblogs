---
title: UniSqlAST 设计展台
date: 2026-12-27
tags:
  - Antlr4
  - Go
  - BigData
  - 架构
  - UniSqlAST
---

<div class="unisql-hero">
  <div class="unisql-kicker">ANTLR4-SQL-GO · DESIGN SERIES</div>
  <h2>把方言差异留在解析层，<br>把统一语义交给上层。</h2>
  <p>四场 PPT 风格的设计演讲：统一 AST、方言插件、字段血缘与工程化。多画图，少废话，讲清楚每个设计决策为什么存在。</p>
  <div class="unisql-actions">
    <a class="unisql-btn primary" href="/vpblogs/slides/unisql/" target="_blank" rel="noreferrer">进入设计展台 →</a>
    <a class="unisql-btn" href="/vpblogs/slides/unisql/01-overview.html" target="_blank" rel="noreferrer">直接看第 1 场</a>
    <a class="unisql-btn" href="https://github.com/livebug/antlr4-sql-go" target="_blank" rel="noreferrer">GitHub 仓库 ↗</a>
  </div>
</div>

<div class="unisql-stats">
  <div class="unisql-stat"><strong>4</strong><span>场设计演讲</span></div>
  <div class="unisql-stat"><strong>43</strong><span>页 PPT</span></div>
  <div class="unisql-stat"><strong>11</strong><span>个独立仓</span></div>
  <div class="unisql-stat"><strong>4</strong><span>个 SQL 方言</span></div>
</div>

## 为什么值得讲

多方言 SQL 的麻烦，通常不是“解析不出来”，而是**解析出来以后，每个工具看到的不是同一棵树**。Hive、StaSql、PgSQL、DB2 各有语法；IDE 要补全，血缘要字段级追溯，治理要影响面，测试要往返验证。如果每一层都自己解析，方言差异就会被复制到每一个工具里。

`antlr4-sql-go` 这个项目做了一个不同的选择：**把方言差异关进解析层，把统一语义交给上层**。它用 UniSqlAST 作为公共契约，用 11 个独立仓把依赖方向变成编译期约束，用 conformance 与往返测试把“语义不丢”变成可验证的门槛。

这些设计如果只写成文档，很容易变成“看起来对”的表格。所以这次我把它们整理成了四场 PPT 风格的 HTML 演讲：每场只讲一个主题，尽量用图，尽量把“为什么”讲在前面。

## 四场演讲

<div class="unisql-deck-grid">
  <a class="unisql-deck-link" href="/vpblogs/slides/unisql/01-overview.html" target="_blank" rel="noreferrer">
    <span class="unisql-deck-num">01 · OVERVIEW</span>
    <h3>全景：统一语义底座</h3>
    <p>为什么需要 UniSqlAST？11 个仓如何分层？一次 SQL 分析要经过哪九个阶段？方言为什么是插件？</p>
    <div class="unisql-tags">
      <span class="unisql-tag">架构</span>
      <span class="unisql-tag">流水线</span>
      <span class="unisql-tag">方言插件</span>
    </div>
    <span class="unisql-deck-cta">进入第 1 场 →</span>
  </a>
  <a class="unisql-deck-link" href="/vpblogs/slides/unisql/02-ast.html" target="_blank" rel="noreferrer">
    <span class="unisql-deck-num">02 · AST</span>
    <h3>一棵树的野心</h3>
    <p>Astdict 与 Astnode 为什么是两种形态？生成层如何归一？Walk 如何工作？往返测试为什么是硬指标？</p>
    <div class="unisql-tags">
      <span class="unisql-tag">Astdict</span>
      <span class="unisql-tag">Astnode</span>
      <span class="unisql-tag">Walk</span>
      <span class="unisql-tag">往返验证</span>
    </div>
    <span class="unisql-deck-cta">进入第 2 场 →</span>
  </a>
  <a class="unisql-deck-link" href="/vpblogs/slides/unisql/03-lineage.html" target="_blank" rel="noreferrer">
    <span class="unisql-deck-num">03 · LINEAGE</span>
    <h3>让 SQL 有记忆</h3>
    <p>六类血缘边、Resolver 作用域、跨脚本 DAG、增量缓存、影响分析与 token 级语义模型。</p>
    <div class="unisql-tags">
      <span class="unisql-tag">字段血缘</span>
      <span class="unisql-tag">DAG</span>
      <span class="unisql-tag">增量缓存</span>
      <span class="unisql-tag">影响分析</span>
    </div>
    <span class="unisql-deck-cta">进入第 3 场 →</span>
  </a>
  <a class="unisql-deck-link" href="/vpblogs/slides/unisql/04-engineering.html" target="_blank" rel="noreferrer">
    <span class="unisql-deck-num">04 · ENGINEERING</span>
    <h3>十一个仓，一个契约</h3>
    <p>为什么要拆仓？如何按拓扑序发版？13 个构造 × 4 个方言的矩阵如何锁定？三条职责边界在哪里？</p>
    <div class="unisql-tags">
      <span class="unisql-tag">11 个仓</span>
      <span class="unisql-tag">契约测试</span>
      <span class="unisql-tag">发布纪律</span>
      <span class="unisql-tag">0 replace</span>
    </div>
    <span class="unisql-deck-cta">进入第 4 场 →</span>
  </a>
</div>

## 先看全景：11 个仓，三层依赖

应用只依赖门面与编排，方言是插件，`unisql-ast` 是所有仓唯一共享的契约。消费方只引版本化成品包，不 clone 源码、不写 `replace`。

```mermaid
flowchart TB
    subgraph APP["应用层（二进制）"]
        CLI["sql-analyzer<br/>CLI"]
        LSP["sql-analyzer-lsp<br/>LSP"]
    end
    subgraph DOMAIN["领域层（库）"]
        LIN["unisql-lineage<br/>血缘 / 批量 / 缓存"]
        PAR["unisql-parser<br/>解析门面"]
        REN["unisql-render<br/>渲染 / 反编译"]
        D["unisql-dialect-*<br/>Hive / StaSql / PgSQL / DB2"]
    end
    AST["unisql-ast<br/>Astdict / Astnode / Walk"]
    CF["unisql-conformance<br/>跨仓契约测试"]

    CLI --> LIN & PAR
    LSP --> LIN & PAR
    CLI -. blank import .-> D
    LSP -. blank import .-> D
    LIN --> PAR & REN
    LIN --> AST
    PAR --> AST
    REN --> AST
    D --> AST
    CF -. 验证 .-> AST
```

这张图的重点不是“仓多”，而是**依赖方向单向**：应用依赖领域，领域依赖契约，契约零依赖。验证仓独立存在，避免 `parser ↔ lineage` 的模块环。

## 一棵树，两种形态

同一个语义，在流水线里有三种表示。ParseTree 是方言内部工作台；Astdict 是跨语言交换格式；Astnode 是 Go 语义层的强类型消费视图。

```mermaid
flowchart LR
    SQL["SQL 文本"] --> PT["ParseTree"] --> L["方言 Listener"]
    L --> D["Astdict<br/>map[string]any / JSON"]
    D --> N["Astnode<br/>Go 强类型结构"]
    D --> R["Render<br/>JSON / Mermaid / 反编译"]
    D --> S["Serve / LSP"]
    N --> A["血缘 / 分析"]
```

| 表示 | 角色 | 边界 |
|---|---|---|
| ParseTree | ANTLR 规则树 | 方言内部，不泄漏到下游 |
| Astdict | 字典式交换格式 | 跨语言、可 JSON、唯一规范表示 |
| Astnode | 强类型消费视图 | 编译期类型安全，供血缘 / Walk / LSP 使用 |

关键约束是**转换单向**：Astdict → Astnode；方言差异在生成层归一，消费端不再写 `if Hive / if StaSql` 的分支。

## 从 SQL 到血缘

字段级血缘不是把表名连起来，而是把每个目标列追溯到源列，并标注它是直接映射、转换、过滤、JOIN、分组还是窗口。

```sql
INSERT INTO dws.orders_daily
SELECT o.uid,
       SUM(o.amount) AS gmv
FROM ods.orders o
JOIN ods.users u ON o.uid = u.uid
WHERE o.dt = '${bizdate}'
GROUP BY o.uid;
```

```mermaid
flowchart LR
    OU["ods.orders.uid"] -->|direct| TU["dws.orders_daily.uid"]
    OA["ods.orders.amount"] -->|transform SUM| TG["dws.orders_daily.gmv"]
    OD["ods.orders.dt"] -->|filter| TG
    UU["ods.users.uid"] -->|join| TG
    OU -->|groupby| TG
```

系统目前有 6 类边：`direct` / `transform` / `filter` / `join` / `groupby` / `window`。条件边（filter / join）表达“两表如何关联”，不计入目标输出列；映射边才回答“这个值从哪来”。

## 工程：把架构约束变成发布纪律

- **拆仓**：11 个独立仓，各自版本与 CI；开发副本用 `replace`，发布 tag 剥离。
- **拓扑发布**：`ast → parser / render / dialects → lineage → apps → conformance`；顺序错了，发布脚本会直接失败。
- **契约测试**：13 个基础构造 × 4 个方言；解析、Astnode、产出表登记都要断言。
- **0 replace**：消费者只看到版本化成品包；源码耦合被彻底切断。

<div class="unisql-note">
  <strong>怎么读：</strong>四场演讲都是独立的 16:9 HTML 演示页，支持 <span class="mono">← →</span> 翻页、<span class="mono">O</span> 页面总览、<span class="mono">F</span> 全屏、<span class="mono">P</span> 打印 / 导出 PDF。没有外部依赖，离线也能放。
</div>

## 源码与设计文档

- 项目入口：[antlr4-sql-go](https://github.com/livebug/antlr4-sql-go)
- 架构与仓拓扑：[022-子仓能力与整体架构](https://github.com/livebug/antlr4-sql-go/blob/master/docs/design/022-%E5%AD%90%E4%BB%93%E8%83%BD%E5%8A%9B%E4%B8%8E%E6%95%B4%E4%BD%93%E6%9E%B6%E6%9E%84.md)
- AST 规范：[027-UniSqlAST 标准规范](https://github.com/livebug/antlr4-sql-go/blob/master/docs/design/027-UniSqlAST%E6%A0%87%E5%87%86%E8%A7%84%E8%8C%83.md)
- 方言接入 SOP：[019-多方言能力矩阵与新方言接入指南](https://github.com/livebug/antlr4-sql-go/blob/master/docs/design/019-%E5%A4%9A%E6%96%B9%E8%A8%80%E8%83%BD%E5%8A%9B%E7%9F%A9%E9%98%B5%E4%B8%8E%E6%96%B0%E6%96%B9%E8%A8%80%E6%8E%A5%E5%85%A5%E6%8C%87%E5%8D%97.md)
- 血缘分层：[023-lineage 分层重构设计](https://github.com/livebug/antlr4-sql-go/blob/master/docs/design/023-lineage-%E5%88%86%E5%B1%82%E9%87%8D%E6%9E%84%E8%AE%BE%E8%AE%A1.md)

<a href="/vpblogs/slides/unisql/" target="_blank" rel="noreferrer">← 返回展台首页</a>
