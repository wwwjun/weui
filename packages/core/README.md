# @weui-skill/core · 框架无关核心层

> **在线站点**：<https://wwwjun.github.io/WeUI-skill/core/> · **WeUI 生态总览**：<https://wwwjun.github.io/WeUI-skill/>

React / Vue / Svelte 三个 `@weui-skill/*` 组件库共用的**唯一实现**：只含不含任何框架 API 的纯逻辑，三个库通过各自的薄壳（re-export）消费。

## 内容

| 模块 | 导出 |
|---|---|
| `utils` | `cx`（class 名拼接，支持字符串与对象形式） |
| `types` | `ControlSize`（sm / md / lg 三档控件尺寸） |
| `theme` | `applyTheme` / `getTheme` / `themeInitScript` / `THEME_ATTRIBUTE` / `THEME_STORAGE_KEY` / `ThemeMode` |
| `date` | `parseDate` / `formatDate` / `addDays` / `addMonths` / `isSameDay` / `isWeekend` / `monthGrid` / `WEEK_LABELS` |
| `overlay` | `computeOverlayPosition` / `focusableIn` / `trapFocus` / `lockScroll` / `Placement` / `Rect` / `CloseReason` 等 |
| `modal-layer` | `openModalLayer`（多模态栈：焦点陷阱挂起/恢复、滚动锁计数、Esc 只关栈顶） |
| `roving-focus` | `RovingFocus` 控制器 / `RovingFocusOptions`（方向键漫游 + typeahead，三库 `useRovingFocus` 共用一个类） |
| `table` | `TableColumn` / `TableRowData` / `flattenRows` / `loadSettings` / `saveSettings` / `orderedColumns` / `sortRows` / `nextSortState` / `ariaSortOf` / `collectRowLeaves` / `subtreeLeafKeys` / `rowCheckState` / `toggleKeys` / `toggleKey` / `virtualWindow` 及行高、缩进、阈值常量 |
| `tree` | `TreeNode` / `computeCheckStates` / `collectLeavesOf` / `flattenVisibleTree` / `expandCheckedKeys` / `toggleTreeNodeCheck` |
| `pagination` | `PageToken` / `buildPages` / `pageCount` / `clampPage` / `pageRange` / `ellipsisInfo` |
| `time-picker` | `pad2` / `normalizeTime` / `buildTimeColumns` / `timeParts` |
| `input-number` | `clampNumber` / `numberBounds` |
| `field` | `FieldIds` / `resolveFieldA11y`（由 id 与状态推导 `aria-invalid` / `aria-describedby`） |

## 开发

```bash
npm install      # 会通过 prepare 自动构建
npm run build    # tsc → dist（ESM + d.ts + sourcemap）
npm test         # vitest + jsdom
npm run typecheck
```

## 被三库引用方式（本地）

三库 `package.json` 以 `"@weui-skill/core": "file:../WeUI-core"` 引用本包（npm 会软链到 `node_modules/@weui-skill/core`）。
三库 `src/` 下对应文件（`utils.ts` / `types.ts` / `theme.ts` / `components/_date.ts` / `components/_overlay.ts`，Svelte 另有 `components/_roving.ts`）仅保留 re-export，**不再保存实现**。
P1 迁入的纯逻辑（Table / Tree / Pagination / TimePicker / InputNumber / Field）由组件直接 `import ... from "@weui-skill/core"`，库内只留渲染与状态容器；`WeUI-skill/scripts/check-consistency.mjs` 会检查这些函数名不再被重新定义。

> 发布到 npm 时：先发布 `@weui-skill/core`，再把三库的依赖从 `file:../WeUI-core` 改为 `^0.1.0`（或整体迁入 monorepo 用 workspace 协议）。
