# AGENTS.md · UI 设计规范技能包（weui-skill）

本目录（weui monorepo 的 `packages/skill`）是一个「UI 设计规范」技能包。`SKILL.md` 是标准 Skill 入口（Claude Code / Trae 原生识别）；读本文件的 Agent（Codex / Cursor / WorkBuddy 等）按以下同一套约定使用，两者内容一致。

> 当前开发进度、已完成组件、精确断点与续作约定见本包目录 `PROGRESS.md`；继续批量实现组件前请先读它。

## 在线站点（WeUI 生态）

生态总入口（同一站点子路径，页内顶部可切换全部子项目）：<https://wwwjun.github.io/weui/>

| 项目 | 包名 | 在线站点 |
|---|---|---|
| WeUI-skill（规范包） | `weui-skill` | <https://wwwjun.github.io/weui/> |
| WeUI-react | `@weui-skill/react` | <https://wwwjun.github.io/weui/react/> |
| WeUI-vue | `@weui-skill/vue` | <https://wwwjun.github.io/weui/vue/> |
| WeUI-svelte | `@weui-skill/svelte` | <https://wwwjun.github.io/weui/svelte/> |
| WeUI-core | `@weui-skill/core` | <https://wwwjun.github.io/weui/core/> |
| WeUI-styles | `@weui-skill/styles` | <https://wwwjun.github.io/weui/styles/> |

## 任务路由

| 任务 | 必读 | 按需 |
|---|---|---|
| 生成一个页面 / 落地页 | `styles/<风格>/style.md` | `references/foundations.md` 响应式小节、`references/patterns.md` |
| 实现某个组件 | `style.md` 对应行 + `references/components.md` 对应行 | `references/implementation.md`、`references/platform-mapping.md`；目标框架是 React 且风格为宋代美学时，先看同仓 `packages/react` 里有没有现成组件（Vue / Svelte 见 `packages/vue`、`packages/svelte`） |
| 在 React 项目里使用现成组件（宋代美学） | 根目录 `README.md`「React 组件库」一节 | 需要新增组件时：`style.md` 对应行 + `references/implementation.md` |
| 从零搭组件库 | `style.md` + `components.md` 全文 + `implementation.md` | `references/a11y-checklist.json` 验收 |
| 跨端（iOS/Android） | `style.md` + `platform-mapping.md` | `components.md` 平台差异备忘 |
| 深色模式接入 | `style.md` Token 表 | `foundations.md` 深色模式 |

## 硬性约定

1. 风格唯一入口是 `styles/<风格>/style.md`（token 浅/深、规则、58 类组件取值全在内），读完即可生成页面；`references/` 按需再读，不要预先全读。
2. 现有风格：`minimal`（极简主义）、`song-aesthetic`（宋代美学）。
3. 产出只引用语义 token 名（`color.action`、`space.md`），不写字面色值、零散字号、魔法 z-index。
4. 深浅模式只换 token 值，不改布局、间距、字号、组件结构。
5. 底线：正文对比度 ≥ 4.5:1；焦点环 2px + 2px 偏移；点击区 ≥ 44；五态齐全（default / hover / active / focus-visible / disabled）且不只靠颜色区分。

## 校验

改动规范文件或产出组件库后运行（Node ≥ 18，零依赖；组件样式校验由同仓三库的 `scripts/verify-css.mjs` 负责，仓库根 `npm run verify` 会一并执行）：

```bash
node scripts/verify.mjs        # 或 npx weui-skill verify
```

必须 0 errors 才算通过。扩展方式（新增风格 / 组件增废）见 `SKILL.md`。

React / Vue / Svelte 组件库位于同仓 `packages/react`、`packages/vue`、`packages/svelte`（宋代美学，尚未发布到 npm），开发命令与约定见各自 README.md。
