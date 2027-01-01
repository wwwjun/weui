# @weui-skill/styles

> **在线站点**：<https://wwwjun.github.io/weui/styles/>（Token 表 + 真实组件实时预览） · **WeUI 生态总览**：<https://wwwjun.github.io/weui/>

本包位于 weui monorepo 的 `packages/styles`，是 React / Vue / Svelte 三库（`packages/react` / `packages/vue` / `packages/svelte`）的**规范样式单一来源**。

## 内容

| 目录 / 文件 | 说明 | 库内落点 |
|---|---|---|
| `components/**` | 65 个组件 CSS（ax- BEM，只引用语义 token） | `src/components/**`（同名相对路径） |
| `base.css` | 焦点环、点击区外扩、视觉隐藏等基础设施 | `src/styles/base.css` |
| `style.css` | 全量入口（66 个 @import 的登记处） | `src/styles/style.css`（生成头注释 + 同一 import 段） |
| `recipes/*.css` | 每风格的组件变量 | `src/styles/recipes/` |
| `tokens/*/theme.css` | 每风格 token（固化自 WeUI-skill 规范包） | `tokens/` |
| `themes/*.css` | 由 `scripts/build-themes.mjs` 从 tokens + recipes 生成 | `src/styles/themes/` |

## 使用

改动任何样式只改本包，然后在仓库根同步到三库：

```bash
npm run sync                          # 写入三库（= npm run sync -w @weui-skill/styles）
npm run sync:check                    # 只比对，退出码 1 = 有差异
# 也可直接：node packages/styles/scripts/sync-styles.mjs [--check]
```

三库的 `npm run verify`（`packages/<库>/scripts/verify-css.mjs`）内置新鲜度检查：库内样式与规范包不一致即报错；
根目录 `scripts/check-consistency.mjs` 同样以本包为基准。

新增组件：在 `components/` 放 CSS → 在 `style.css` 登记 @import → 同步。
