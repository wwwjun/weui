# 工作进度交接文档（WeUI-vue）

> **建仓说明（2026-12-31）**：`WeUI-react` 组件库开发接近完成（规范 58 类契约全实现），本仓库作为其 Vue3 版本新开独立仓库。
> 架构与约定对齐 `../WeUI-react/PROGRESS.md`：`ax-` BEM 前缀、样式只引用语义 token、主题脚本合成、verify-css 校验、入口自检，全部脚本直接复用。
>
> 当前状态：**全部批次（A–H）落地，React 版组件已全量移植；docs 组件文档站同构移植完成（8 分类 66 组件 + 实时演示）；按需引入支持落地（整包摇树 / 深路径 / unplugin resolver）**（verify 0 errors / 0 warnings、61 个测试文件 374 用例全过、vue-tsc 通过、构建 + 入口自检 + check:on-demand 通过、docs:build 通过且全部 demo 挂载渲染 smoke 全绿）。尚未 git init。

## 1. 建仓决策

1. 仓库位置：`/Users/klausj/learning/dev/skill/WeUI-vue`，与 WeUI-react 平级、独立成仓。
2. **CSS 与类名与 React 版完全同源**：组件 CSS、base.css、recipes、tokens 从 React 仓库原样复制（verify-css.mjs / build-themes.mjs / check-exports.mjs / utils.ts / types.ts / theme.ts 亦同）。
3. 组件实现用 Vue3 SFC（`<script setup lang="ts">`），API 按 Vue 惯例适配（见 README 对照表），a11y 结构与 React 版一致。
4. 类型声明用 `vite-plugin-dts`（vue-tsc 直接 emit 对 SFC 不完整）。

## 2. 已完成（首批 10 组件 + 批次 A–D）

- **基础设施**：`utils.ts(cx)`、`types.ts(ControlSize)`、`theme.ts(applyTheme/getTheme/themeInitScript)` 原样复用；`useId` 用 Vue 3.5 内置（替代 React useId）。
- **首批**：`Button`、`Spinner`、`Link`、`Field` + `useFieldA11y`、`Input`、`Textarea`、`Checkbox` / `Radio` / `CheckGroup`、`Switch`、`Tag`、`Divider`。
- **批次 A（Icon / Typography / Grid）**：Icon（PATHS 放普通 `<script>` 块导出）、Typography 6 个 SFC、Grid.ts（Space/Row/Col/Layout 系列，渲染函数 + flattenSlots）。
- **批次 B（Avatar / Badge / Card / Alert / Empty / Kbd）**：Avatar + AvatarGroup（provide getter）。
- **批次 C（导航与数据展示）**：Tabs、Breadcrumb、Accordion、List、Steps、Progress、Skeleton、Statistic、Timeline、Descriptions（descriptions.css 补 `--desc-cols` / `--desc-span` 默认声明）、Result；grid.css 补 `--row-gutter-y`。
- **批次 D（浮层基础设施 + 浮层类）**：
  - `_overlay.ts` 纯 DOM 工具原样复制；`_floating.ts` Vue 化（useFloating / useModalLayer / useFloatingRootId provide-inject / useTriggerEl 宿主元素解析）。
  - 组件：`Dropdown`、`Tooltip`、`Popover`、`Popconfirm`、`Select`、`Menu`（渲染函数递归子菜单）、`Modal`、`Drawer`、`Toast`、`Notification`、`Pagination`（依赖 Dropdown）。
  - recipes/themes 的 song-aesthetic.css 补 `--menu-motion: 120ms`（React 仓同源缺失）。
- **批次 E（表单与选择类）**：`Segmented`、`Rate`（悬停预览 + 键盘调整）、`InputNumber`（步进/精度/夹取）、`Slider`（轨道点击吸附 + 刻度）、`Search`（防抖 + 清除）、`AutoComplete`（匹配高亮 + combobox a11y）、`Upload`（拖拽 + 受控清单 + 重试）、`Form` / `FormGroup`（全量校验 + 错误聚焦）。
- **批次 F（复杂控件）**：`Calendar`（复用 `_date.ts`；方向键/Home/End/PageUp/Down）、`Transfer`（双栏勾选移动）、`Tree`（勾选三态联动 + 键盘漫游）、`TreeSelect`（复用 Tree；祖先链自动展开）、`Cascader`（分列 + 键盘 async 聚焦）、`Table`（排序/选择联动/树行/虚拟滚动/列设置持久化/固定列 sticky 实测偏移）。recipes/themes 补 `--table-arrow: 14px`；Dropdown 补 `icon` 字段（列设置勾选标记）。
- **批次 G（收尾组件）**：`Anchor`（滚动联动高亮 + 平滑滚动）、`Carousel`（渲染函数组件，slides 传 VNode 数组；≥5s 自动播放 / 悬停暂停 / reduced-motion 关闭）、`Image`（三态 + 重试 + Modal 预览）、`TimePicker`（双列面板 + 列内漫游）、`BackTop`（target 容器 + reduced-motion）、`FloatButton` / `FloatButtonGroup`、`Banner`（四态 + storageKey localStorage 持久化）。
- **批次 H（日期选择补齐）**：`DatePicker`（手输 + 月历面板 + allowClear 清空）、`DateRangePicker`（单输入框 + 双月历联动翻月 + 区间悬停预览 + 起终点交换），复用 Calendar 的 range / dayHover / 受控 view / nav 扩展。至此 React 版组件全量移植完毕（`ls` 对比两仓 components 目录无缺漏）。
- **测试**：61 个测试文件 374 用例，@testing-library/vue + user-event；v-model 用 `h()` 包装组件驱动（**测试里不要用 JSX**——.ts 文件不认 JSX，写 `h()` 渲染函数）。
- **docs 组件文档站（同构移植 React 版，2026-12-31）**：
  - 框架：独立 vite 入口（`docs/vite.config.ts`，root=docs、`DOCS_BASE` 支持子路径部署）、hash 路由（router.ts 模块级单例 ref）、shell.vue（侧边搜索过滤 + Switch 主题切换）、Home / QuickStart / Theming / ComponentsOverview / ComponentPage 五页面、CodeBlock / Demo / PropsTable / ApiBlocks 四个 blocks、docs.css 原样复制。
  - 内容：`docs/content/` 8 分类 66 组件（basic 11 / layout 3 / display 15 / navigation 5 / overlay 9 / form 9 / complex 8 / misc 6），全部 demo 用 `h()` 实时渲染（`DemoDef.render: () => VNode`）；API 表按 Vue 版接口重写（v-model / 插槽 / 事件差异均标注）。
  - 关键差异点：触发器类组件统一 `#trigger` 插槽（slot props `{ open, toggle }`）；ReactNode 类 props → 插槽（Modal/Drawer #title/#footer、Banner #action、Notification #title、Toast 默认插槽、Field #label/#error/#helperText）；Modal/Drawer/Toast/Notification 无 container prop（Teleport body 全屏）；Search 的 onSearch 是函数 prop 非事件；Dropdown items 的 icon 为图标名 string。
  - 验证：`docs:build` 通过（199 modules）；临时 smoke 测试挂载全部 66 组件的每个 demo 无错（跑完已删）。
  - `src/index.ts` 补齐 `Upload` / `Form` / `FormGroup` 导出（此前遗漏，docs 引入时暴露）。
- **按需引入支持（2026-12-31）**：
  - 三种方式：① 整包入口 + `sideEffects` 摇树（实测 rollup/rolldown 下未用组件代码确实被剔除）；② 深路径 `@weui-skill/vue/components/<Dir>` + `<Dir>/style` 样式模块（JS 与样式都真正按需）；③ `@weui-skill/vue/resolver` 提供 `WeuiVueResolver()`（unplugin-vue-components 契约 `{ name?, from, sideEffects }`，模板写 `<AxButton>`，prefix 可配置）。
  - 样式走 **JS 模块图**（element-plus 同款思路）：`src/components/<Dir>/style.ts` 直接 import base.css + 依赖闭包内所有组件的 css 文件 + 自身 css；多组件同时按需引入时 bundler 模块级去重（base / icon / button 等共享 css 只打一份，check 断言验证）。**关键坑 1：package.json 的 sideEffects 必须包含 `**/style.js`**——只写 `["*.css"]` 会把纯副作用样式模块 tree-shake 掉，css 链整个消失；index.js 保持无副作用才摇得动 JS。**关键坑 2（2026-12-31 晚发现并修复）**：rolldown 在 lib 多入口构建下会**静默丢弃「指向纯外部 css 入口模块」的跨入口 import**（即 style.ts 里 `import "../Button/style"` 这类，treeshake:false 也丢；带 export 或扁平入口才保留）——导致 Popconfirm/Input/Modal 等 29 个组件的依赖样式丢失。修复：style.ts 改为直接 import 闭包内的 css **文件**（css 是 external 不会丢），_floating.css 按「自身或闭包内任一目录使用浮动」决定，去重仍由使用方 bundler 完成。
  - lib 构建对 css external（`external: ["vue", /\.css$/]`），css 原文件由 `copy-on-demand-css` 插件原样复制进 dist（保持相对路径），style.js 里的 css import 由使用方 bundler 打包时解析。**坑：css 若不 external，vite 会把 css-only 模块抽成根部散落的 styleN.css 资产，与组件失去对应关系**。
  - 生成脚本 `scripts/build-entries.mjs`（`npm run entries`，predev / prebuild 自动跑）：解析 `src/index.ts` 作为单一事实来源，生成每组件 `src/components/<Dir>/index.ts`（63 个）、`style.ts`（63 个）、`src/resolver-map.ts`，并同步 package.json 的 exports 子路径（`./components/*` + `./resolver`）。
  - 构建命名：lib 模式 + `fileName: (_format, entryName) => entryName + ".js"` 保留入口 key 的目录结构。**两个坑**：lib 模式下 fileName 字符串会把多入口压平到 dist 根部（入口名 dedupe 成 index2.js…）；非 lib 模式（vite8/rolldown）多 JS 入口产物全部 0 字节——必须用 lib + fileName 函数。
  - 回归：`npm run check:on-demand`（scripts/on-demand-check.mjs）用 vite API 构建真实用例 29 项断言：整包摇树不含 ax-table/ax-tree、深路径单组件 CSS 5.2KB / 双组件 9.1KB（base 只打一份）、resolver 契约与 63 目录产物齐全、共享实现唯一性（E 组 6 条）、依赖样式连带（F 组 5 条：Popconfirm 带 Button/Spinner、Image 带 Icon/Modal、Input 带 Field；F2 组 1 条：全部 30 个有跨目录依赖的目录逐个 consumer 实建，断言 base + 按需 _floating + 依赖闭包每个目录 + 自身 css 标记全部出现在产物 CSS 中）。
- **playground**：`dev/`（index.html + main.ts + App.vue + theme-boot.js），覆盖首批组件与深浅切换。

## 3. Vue 移植的实现要点（后续组件照此办理）

1. **v-model**：`defineModel()`；未绑定时 ref 是本地状态 → 非受控可用（`defaultValue` 初始化用本地 ref 兜底，`current = model.value ?? inner.value`）。
2. **attrs 透传**：组件根多为 `inheritAttrs: false`；class 显式参与 `cx()` 拼接，特殊 key（如 Button 的 `onClick`）要从 `v-bind` 里剥离后手工转发（加载态守卫依赖这一点）。
3. **原生属性绑定**：`indeterminate` 这类 DOM property 用 `:indeterminate="..."` 绑定（Vue 自动按 property 设置），**不要用 watchEffect + template ref**（时序不稳）。
4. **label 类 attrs**：CheckGroup 的 `label` 设计为 attrs 透传（字符串走 aria-label，非字符串走隐藏 span + aria-labelledby），测试传参放 `attrs` 而不是 `props`。
5. **defineModel 回调类型**：emit 类型是 `(value: T | undefined) => any`，测试里 onUpdate 处理器参数要写 `T | undefined`。
6. **槽存在性判断**：`useSlots()` 后 `Boolean(slots.xxx)`，与 React 的 props 传节点等价。
7. **渲染函数事件命名（重要坑）**：`h()` 里多词事件必须与 DOM 事件名一致的小写拼写——`onMouseenter` / `onMouseleave`（`onMouseEnter` 会被 Vue hyphenate 成 "mouse-enter" 而失效）；`onKeydown` / `onClick` 全小写没问题。
8. **嵌套 ref 不自动解包**：`useFloating()` 返回值用 `reactive()` 包装（panelStyle / placementAttr 是 computed），否则模板 `:style="floating.panelStyle"` 绑定到 ref 对象本身被忽略。
9. **useTriggerEl 锚点解析**：不要在 watchPostEffect 里调用 slot 函数拿 vnode.el（新 vnode 未挂载，el 恒 null）；正确做法是触发器插槽外包一个 `display: contents` 宿主元素传 ref，从宿主取 `firstElementChild`。
10. **内部关闭要闭环 v-model**：Modal / Drawer 的 Esc / 遮罩 / 按钮关闭路径统一走 `model.value = false + emit`，v-model 用户才能自动收到状态变化（React 受控语义下是父级 setOpen，Vue 用 v-model 必须由组件 emit）。
11. **Tooltip 冒泡监听**：包裹 span 模式下用 `@mouseover` / `@mouseout`（mouseenter/mouseleave 不冒泡），配 relatedTarget 判断防内部移动抖动；`@focusin` 冒泡对应 React 的 onFocus。
12. **测试时序**：`fireEvent.click` 后 DOM 更新是异步的，断言前 `await nextTick()`；fake timers 定时器用例拆开写 `await vi.advanceTimersByTimeAsync(...)`（userEvent + fake timers 会挂起）；`toHaveValue` 断言前注意元素可能被重渲染替换，重新查询再断言。
13. **Host 选项 API 类型**：测试 Host 的 options API this 类型推断不完整，直接 `const Host: any = {...}`（React 版测试同样松散）；`v-model` 绑定的 data 初值用 `undefined`（绑 0 会走受控分支污染非受控默认值，如 Pagination pageSize=0 → count=Infinity）。

## 4. 遗留与注意事项

1. **WeUI-react 仓库当前 verify 不是绿的**（10 errors / 1 warnings）：Menu transition 字面 120ms、Switch 视觉隐藏 1px、Table 14px、Toast outline-offset 2px、`--desc-cols` / `--desc-span` / `--row-gutter-y` / `--focus-ring` 未定义、主题文件过期。Vue 仓只继承了 Switch 一处，已按 base.css 常量模式（`--visually-hidden-size: 1px`）修复；**React 仓的 10 个错误未动，需另行修复**（React 仓 build-themes 与 verify 因未生成主题会同时告警）。
2. React 版组件已全量移植完毕；后续只有迭代修复类工作。 recipes/themes 中相应变量区段均已存在。
14. **async 事件处理器与 currentTarget**：原生事件对象在 dispatch 结束后 `currentTarget` 被置 null——async 键盘处理器（如 Cascader 的 await pick 后 focusIn）必须在函数开头先缓存容器引用。
15. **defineModel 命名 prop**：`defineModel("selectedKey")` 对应的 prop 名是 `selectedKey`（不是 `model-value`），跨组件传值写 `:selected-key="x"`；传错名字会静默 fallthrough 成 attrs。
16. **onMounted 测量**：需要读 DOM 尺寸的初始化（如 Table 固定列偏移）放 onMounted；`watch(..., {flush:"post", immediate:true})` 首次执行时 DOM 尚未挂载。
17. **props 必须显式声明（重要坑）**：Vue 不认识的 prop（如漏写 `defaultValue` 声明）会静默 fallthrough 成 attrs，不报错但值丢失——React 仓每个 prop 都要在 Vue 的 Props 接口里补全，否则非受控初始值全空、面板回退到当天月份这类 bug 极难排查。
18. **disabled 元素的事件守卫**：jsdom 会向 disabled 按钮/输入框派发 click/focus 事件（真实浏览器不会，React 有框架层屏蔽），Vue 组件需在处理函数里自行 `if (props.disabled) return`（FloatButton / DatePicker / DateRangePicker 均已加守卫）。
19. **onMounted 内更新需 nextTick 断言**：挂载钩子里改 ref（如 BackTop 首帧可见性、Anchor 初始高亮）触发的重渲染是异步的，测试同步断言会读到旧 DOM，断言前 `await nextTick()`。
20. **onBeforeUnmount 清理渲染函数组件的定时器**：Carousel 这类 .ts 渲染函数组件的 setInterval 用 `watch(..., {immediate:true})` 启动 + `onBeforeUnmount(stopTimer)` 清理，模式与 SFC 相同。
3. `npm run dev`（playground 人工视觉抽测）尚未做，与 React 版同样的待办；docs 站 `npm run docs` 已通过 build + 全 demo 挂载 smoke 验证，人工视觉抽测同样待做。
4. 未 git init / 未 npm 发布。

## 5. 继续开发时必须遵守的约定（与 React 版一致 + Vue 附加）

1. 取值唯一来源是 React 仓库同源的 `styles/song-aesthetic/style.md` 组件表；不写字面取值；无法用 token 表达的取值加进 `src/styles/recipes/song-aesthetic.css` 再 `npm run themes`。
2. 每写一个 CSS 必须在 `src/styles/style.css` 登记 `@import`，组件在 `src/index.ts` 导出，否则 verify / check-exports 报错。
3. CSS 优先从 React 仓库复制同名文件（保证两版视觉一致）；复制后必须 `npm run verify` 确认 0 errors（React 仓近年批次有字面值遗留，不能盲信）。

### 按需引入清扫（2026-12-31）

- **过期生成物清理（`scripts/build-entries.mjs`）**：组件删除 / 目录不再有自身 CSS 时，残留的 `index.ts` / `style.ts` 若带「生成文件，勿手改」标记且不在当前预期集合内则删除（手写文件不动）；style 子路径 export 判定改用本次生成的 `expectedStyle` 集合，不再靠 `existsSync(style.ts)`（避免旧文件造成导出残留）。
- **生成物纳管**：`.gitignore` 增加 `src/components/*/index.ts`、`src/components/*/style.ts`、`src/resolver-map.ts`；`pretest` 加 `npm run entries`，新增 `pretypecheck: npm run entries`，保证干净检出可直接 typecheck / test。
- **resolver 文档纠偏**：`prefix` 默认 Ax 实际同时接受 `<AxButton>` 与裸名 `<Button>`（原注释只说 `<AxButton>`）；`prefix: ""` 仅裸名。`src/resolver.ts` 注释与 README 已同步。
- **验证**：`npm run entries` 幂等（63 入口 / 63 样式 / 82 resolver 映射 / 127 exports 子路径不变）；伪造 `__StaleProbe` 生成文件验证清理逻辑（stale index.ts 被删、手写 keep.ts 保留）；verify 0/0、typecheck 通过、`check:on-demand` 全过。
