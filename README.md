# weui · WeUI-skill 生态 monorepo

> 设计规范、规范样式、框架无关核心层与 React / Vue / Svelte 三套组件库同处一个仓库：
> 一次提交完成一条完整变更链（`core → styles → 三库 → skill`），一次 CI 校验、一次部署。

**在线站点（GitHub Pages）**：<https://wwwjun.github.io/weui/>
（总览页可页内切换 React / Vue / Svelte / Core / Styles，另含极简 `/minimal/` · 宋代美学 `/song-aesthetic/` 两套风格包预览）

## 包一览

| 包 | 路径 | 在线站点 | 说明 |
|---|---|---|---|
| `@weui-skill/core` | `packages/core` | <https://wwwjun.github.io/weui/core/> | 框架无关核心层：主题、日期、浮层/焦点/滚动锁、表格/树/分页等 13 模块 |
| `@weui-skill/styles` | `packages/styles` | <https://wwwjun.github.io/weui/styles/> | 规范样式单一来源：65 份组件 CSS、base、recipes、tokens 与生成主题 |
| `@weui-skill/react` | `packages/react` | <https://wwwjun.github.io/weui/react/> | 宋代美学 React 组件库（68 个导出组件） |
| `@weui-skill/vue` | `packages/vue` | <https://wwwjun.github.io/weui/vue/> | 宋代美学 Vue3 组件库（与 React 同源样式） |
| `@weui-skill/svelte` | `packages/svelte` | <https://wwwjun.github.io/weui/svelte/> | 宋代美学 Svelte 5 组件库（runes） |
| `weui-skill` | `packages/skill` | <https://wwwjun.github.io/weui/> | 平台中立 UI 设计规范技能包（`SKILL.md` / `npx weui-skill`），生态总入口 |

## 目录结构

```
weui/
├── package.json                  # npm workspaces + 根脚本（校验 / 构建 / 站点 / 发布）
├── .changeset/config.json        # fixed 组：五个代码包同版本；weui-skill 独立演进
├── scripts/
│   ├── build-site.mjs            # 聚合站点：总览 + 三库文档 + core/styles + 风格预览 → site/dist
│   ├── check-consistency.mjs     # 三库一致性校验（样式单一来源 / 共享内核 / 导出集合 / 发布配置）
│   ├── check-test-contract.mjs   # P0 契约测试覆盖扫描
│   └── shared/                   # 构建脚本公共内核（entry / export / verify-css）
├── site/hub/index.html           # 生态总览页（页内 iframe 切换各子站）
├── .github/workflows/            # ci.yml · pages.yml · release.yml
└── packages/
    ├── core/                     # @weui-skill/core
    ├── styles/                   # @weui-skill/styles（样式单一来源 + 站点生成脚本）
    ├── react/                    # @weui-skill/react（src / docs / dev）
    ├── vue/                      # @weui-skill/vue
    ├── svelte/                   # @weui-skill/svelte
    └── skill/                    # weui-skill（SKILL.md / AGENTS.md / styles / references）
```

依赖关系：`core` 与 `styles` 是两个单一来源；`react` / `vue` / `svelte` 通过 npm workspaces 依赖二者（`"@weui-skill/core": "^0.1.0"`、`"@weui-skill/styles": "^0.1.0"`，npm 自动软链到 `packages/*`）；三库的样式资产由 `packages/styles/scripts/sync-styles.mjs` 同步生成；`packages/skill` 是设计规范来源与生态文档。

## 快速开始

需要 Node `^22.22.2 || ^24.15.0 || >=26`（Svelte 测试依赖；`weui-skill` 技能包本身仅需 Node ≥ 18）。

```bash
npm install              # 根目录一次安装全部 workspace（core 的 prepare 会自动构建）

npm run verify           # 生成主题 → 一致性校验 → 规范校验 → 三库样式校验
npm run typecheck        # core / react / svelte 类型检查（Vue 单独见下）
npm run test             # core / react / vue / svelte 全部单测
npm run build            # 构建 core 与三库（含类型声明、按需入口与入口自检）
npm run site             # 构建聚合站点到 site/dist/（默认站点根路径 /weui/）
```

常用单项命令（`-w` 指定 workspace，也可进入 `packages/<name>` 后直接 `npm run <script>`）：

```bash
npm run build:core                         # 只构建 @weui-skill/core
npm run sync -w @weui-skill/styles         # 把 styles 同步到三库
npm run sync:check -w @weui-skill/styles   # 只比对三库样式是否过期
npm run themes -w @weui-skill/react        # 生成主题文件（predev/prebuild/pretest 自动执行）
npm run docs -w @weui-skill/react          # React 文档站本地开发（http://localhost:5173）
npm run docs:build -w @weui-skill/vue      # 构建 Vue 文档站到 packages/vue/docs/dist/
npm run verify -w weui-skill               # 规范包校验（等价 npx weui-skill verify）
npm run verify:contract                    # P0 契约测试覆盖扫描
```

> 已知问题：`npm run typecheck:vue` 仍有 19 个既有类型错误（`Notification` / `Popconfirm` 的 `defineModel` 重载、部分测试回调签名等，合并前已存在），因此根 `typecheck` 暂不包含 Vue；其余三包与全部单测均通过。

## 站点构建与部署

- `npm run site` 依次构建 `core`、三库文档站（`DOCS_BASE` 由脚本注入为 `<SITE_BASE><name>/`）、`styles` 站点，并组装：
  `site/dist/{index.html, react/, vue/, svelte/, core/, styles/, minimal/, song-aesthetic/}`。
- 本地预览（任意静态服务器）：

```bash
SITE_BASE=/ npm run site
cd site/dist && python3 -m http.server 8000    # http://localhost:8000/
```

- 线上：推送 `main` 后由 `.github/workflows/pages.yml` 执行 `npm run site`（`SITE_BASE=/weui/`）并部署到 GitHub Pages（`https://wwwjun.github.io/weui/`）；总览页与子站使用相对链接，无需分别配置。
- 各子站不再单独维护 Pages / `gh-pages` 分支；旧 URL 仅作历史入口保留在旧仓库。

## 版本与发布

- 变更说明：`npm run changeset`。
- 五个代码包（`@weui-skill/core`、`@weui-skill/styles`、`@weui-skill/react`、`@weui-skill/vue`、`@weui-skill/svelte`）在 `.changeset/config.json` 的 `fixed` 组内，版本始终一致；`weui-skill` 独立演进。
- 发版：`npm run version`（消费 changeset、更新版本与内部依赖范围）→ `npm run release`（构建后 `changeset publish`）。也可在 GitHub Actions 手动触发 `Release` 工作流（需配置 `NPM_TOKEN` secret）。

## 历史

本仓库由原 6 个独立仓库合并而来：`WeUI-core` / `WeUI-styles` / `WeUI-react` / `WeUI-vue` / `WeUI-svelte` / `WeUI-skill`，各自的提交历史已分别保留在 `packages/<name>` 下。迁移前的旧仓库保留原状作为备份，确认无误后可归档。

## 许可

内部项目（`UNLICENSED`）。
