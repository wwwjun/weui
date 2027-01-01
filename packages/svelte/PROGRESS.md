# 工作进度交接文档（WeUI-svelte）

> 更新时间：2026-12-31 · 适用对象：继续本仓库开发的 Agent / 维护者
> 对照仓库：`../WeUI-react`（API 与行为基准）+ `../WeUI-skill`（设计规范）
> 当前状态：**迁移全部完成 + 极简主题 + 文档站 + 按需引入（含 Vite 自动按需插件）+ SSR 稳定 id**——68 个导出组件（83 个导出名）、playground、两套主题（song-aesthetic / minimal）、文档站（docs/，66 个组件的实时演示 + API 参考）、组件子路径与按组件样式入口（`@weui-skill/svelte/<Name>` + `styles/<Name>.css`）、自动按需插件 `@weui-skill/svelte/vite`（`weuiSvelteStyles()`）；verify 0/0、svelte-check 0/0（含 dev/ 与 docs/）、464 测试全过（69 文件，vmThreads 池约 19s）、全库 id 引用扫描（150 场景 0 悬空/重复/双实例 id 冲突，含 label[for] 与目标可访问文本）与 SSR 输出引用审查（83 导出，真实读取 body）、build + docs:build 均通过。未提交 git。

## 1. 项目定位

`@weui-skill/svelte`：把 React 版 68 个导出组件全量迁移到 **Svelte 5 + runes**。CSS 直接复用（原样拷贝），逻辑层全部重写。用户决策：Svelte 5 runes、直接全量迁移（不逐批确认）。

## 2. 已完成

### 骨架（任务 #1）
- 包名 `@weui-skill/svelte`，构建用 `@sveltejs/package`（svelte-package）**v4**：产物布局固定为 `dist/src`（运行时）+ `dist/types`（声明），package.json exports 已按此映射；`./style.css` 与 `./themes/*` 经 exports 映射保持与 React 版相同的公共 API。
- `src/style.css` 是根级转出口（`@import "./styles/style.css"`），verify 校验的是 `src/styles/style.css`。
- 依赖版本：svelte ^5.63.1、vite ^8.4.5、vitest ^5.1.2、@sveltejs/vite-plugin-svelte ^7.4.0、@sveltejs/package ^4.0.1、@testing-library/svelte ^5.4.2、user-event、jsdom。
- vitest.config.ts 里必须 `resolve: process.env.VITEST ? { conditions: ["browser"] } : undefined`，否则组件测试里 mount 走到 SSR 实现报 `lifecycle_function_unavailable`。
- scripts 三件套（build-themes / verify-css / check-exports）与 React 版完全一致。

### 顺手修复（React 仓库）
- React 仓库 `node scripts/verify-css.mjs` 当时是红的（10 errors）：有 4 个 CSS 被手改后没走 recipes 登记。已按约定把取值登记进两仓库的 `recipes/song-aesthetic.css`（`--menu-motion: 120ms`、`--switch-hidden: 1px`、`--table-arrow: 14px`、`--desc-cols/--desc-span/--row-gutter-y` 默认值）并修掉 toast.css 的 `var(--focus-ring)` 笔误（改为标准三段式 focus ring）。两仓库 verify 现在都是 0/0。

### 基建（任务 #2，含测试）
- `_overlay.ts` / `_date.ts` / `utils.ts` / `theme.ts` / `types.ts`：纯 TS 原样平移（`CloseReason` 移到了 `_overlay.ts`）。
- `_controllable.svelte.ts`：`useControllableState({ get value(){...}, defaultValue, onChange })`，返回 `{ value, set }`（runes 版受控状态）。
- `_roving.ts`：`RovingFocus` 类（框架无关），组件里 `onkeydown={(e) => roving.keydown(e, e.currentTarget)}`。
- `Portal.svelte`：内容包 `display:contents` 包装层，**用 attachment `{@attach portalTo(container)}`** 搬到 body（Svelte 5 的 `use:` action 已废弃，会有 warning）。
- `Floating.svelte`：`<script module>` 放 `FloatingProps` 等公开类型；anchor 用 `bind:this` 传元素；定位/翻转/Esc/点击外部/焦点回归与 React 版行为一致；面板 div 上有 svelte-ignore（role/tabindex 由使用方传）。
- `_modal.svelte.ts`：`useModalLayer(() => open, () => panel, opts)` 返回 `{ keydown }`。
- `Icon/names.ts`（IconName + PATHS）+ `Icon.svelte`（F 前缀圆点在 script 里预计算 shapes，不能用 `{@const}`——runes 模式已废弃）。

### 基础批次（任务 #3，含测试）
Button / Spinner / Link / Field / Input / Textarea / Checkbox / Radio / CheckGroup / Switch / Tag / Divider，全部登记 `src/index.ts`。共 95 用例通过。

### 排版布局批次（任务 #4，含测试）
Typography（Title/Text/Paragraph/Code/Mark/CopyButton）、Space、Row/Col、Layout(+Header/Sider/Content/Footer)，全部登记 `src/index.ts`。Text/Paragraph 的复制兜底用 attachment 读渲染文本；Space 挂载后 $effect 组织 `__item` 包装；Layout 经 context 收集 Sider 上报。

### 数据展示批次（任务 #5，含测试）
Avatar(+Group)/Badge/Card/Alert/Empty/Kbd/List/Accordion/Steps/Progress/Skeleton/Statistic/Timeline/Descriptions/Result 共 16 个，全部登记 `src/index.ts`。当前全库 244 用例。
- Avatar 首字回退：children snippet 先原样渲染进 `.ax-avatar__initial`，attachment 读回 textContent 后替换为首字（不能只渲染首字占位——attachment 读不到未渲染的 snippet）。
- AvatarGroup size 注入走 context，超出 max 的折叠在挂载后 $effect 里做。
- Descriptions 的 placeRows 放置算法在 module script 导出；labelStyle/contentStyle 经 `styleToString()` 转字符串下发（Svelte style 属性只接受 string）。
- Statistic 的 title/value/suffix 为 `string | number | Snippet` 三态；React 版「value 传任意节点」用例对应用 snippet，Svelte 版直接传 snippet。

### 导航批次（任务 #6，含测试）
Tabs / Breadcrumb / Pagination / Menu / Dropdown（提前实现，属浮层反馈批次）共 5 个，全部登记 `src/index.ts`。当前全库 284 用例。
- **Dropdown 无 cloneElement**：trigger 改为 `Snippet<[boolean, () => void]>`（收到 open 与 toggle，触发元素自己接 aria-expanded / onclick）；锚点统一是包装 span，但非 arrow 模式锚点经 `querySelector` 指向触发器本体（Esc 关闭后焦点回触发器、与 React 版一致），arrow 模式锚定包装层（点箭头不被「点击外部」关掉）。包装 span 的 zone click 会判断 target 是否在触发器本体内部，避免双重开合。
- **Menu 递归渲染**：`{#snippet renderItem(item, depth)}` 自引用递归（runes 下 snippet 可自引用）；子菜单触发器经 `{@attach registerTrigger(key)}` 注册进 Map 给 Floating 当锚点；悬停开合的 150ms 延迟计时器用普通变量 + `$effect(() => () => clearHoverTimer())` 清理；activeAncestors 用 `$derived.by` 走 items 树。
- Pagination 内嵌 Dropdown：`items` 里按条件传 `checkIcon` snippet（template 表达式里引用 snippet）。
- role="menu"/"tablist" 容器补 `tabindex={-1}` 过 a11y（a11y_interactive_supports_focus）；Floating 面板 role=menu 时显式传 `tabindex={-1}`。

### 浮层反馈批次（任务 #7，含测试）
Tooltip / Popover / Popconfirm / Select / Modal / Drawer / Toast / Notification（Dropdown 已提前），全部登记 `src/index.ts`。当前全库 327 用例。
- **Tooltip/Popover/Popconfirm 同样无 cloneElement**：触发器经 snippet 注入（Tooltip 的 children 收 `TooltipTriggerArgs` 事件集 + aria-describedby；Popover/Popconfirm 收 open/toggle）。Tooltip/Popover/Popconfirm 的锚点统一是包装 span，但锚点元素经 `querySelector("button, [href]…")` 指向触发器本体（焦点回归语义一致）。
- Tooltip 的悬停桥接：wrapper 用 `onfocusin`/`onfocusout`（focus 不冒泡，focusin 冒泡），`$effect(() => () => clearHideTimer())` 清计时器。
- Select 触发器是自有 button（bind:this 直接当锚点）；多选移除控件是 role="button" 的 span。
- Modal/Drawer：`useModalLayer(() => open, () => panel, …)` + `bind:this={panel}`；面板 role="dialog" 加 `tabindex={-1}` 过 a11y；遮罩 click 加 a11y ignore。
- Notification portal 到共享堆叠容器：`<Portal container={() => ensureStackHost(container)}>`（ensureStackHost 幂等）；引用计数 `stackRefs` 归零时移除全局容器。
- **fake timers 与 Svelte flush 冲突**：`vi.useFakeTimers()` 会劫持 `await new Promise(setTimeout)` 的 flush——自动消失类测试改用短真实时长（duration: 50 + await 120ms），不测「默认 4000ms」数值本身。

### 表单批次（任务 #8，含测试）
Segmented / Rate / Slider / InputNumber / Search / AutoComplete / Upload / Form / FormGroup（Field 属基础批次已有），全部登记 `src/index.ts`。当前全库 360 用例。
- Segmented 的 role="radiogroup" 容器加 `tabindex={-1}` 过 a11y；Rate 悬停预览用独立 `hovered` 状态、键盘 adjust 与点击同径。
- Slider pointerdown 直接吸附到步长（jsdom 里 pointer 事件用 fireEvent 派发）；InputNumber 用 `$effect` 同步 input.value 保持焦点（不能用 bind:value）。
- Search 复用 Input 的 prefix/suffix snippet；**Input 的 `onchange` 是每次输入都触发的事件钩子**（React onChange 语义），Search 经它接 `update()`；onSearch 300ms 防抖（debounce=0 关闭）、Enter 立即触发、clear 直接 onSearch("")。
- AutoComplete：combobox/listbox/aria-activedescendant 全套 + `splitMatch` 三段高亮；建议项提交用 `onmousedown`（早于 blur），防 blur 先关闭面板。
- Upload：受控 fileList（受控时内部不存值，变更经 onFileListChange 回触）；测试里 jsdom 无 DataTransfer，用真数组 + `item()` 伪装 FileList（组件内 Array.from 兼容），drop 用 `fireEvent.drop(zone, { dataTransfer: { files } })`。
- Form：module script 导出 `DEFAULT_LEGEND`（实例 script 直接可见，勿自导入循环引用）；FormData 全量校验，未通过时 `scrollIntoView + focus({ preventScroll: true })` 首个错误控件（jsdom 测试挂 `Element.prototype.scrollIntoView` 桩）。

### 复杂控件批次（任务 #9，含测试）
Calendar / DatePicker / DateRangePicker / Tree / TreeSelect / Cascader / Transfer / Table 共 8 个，全部登记 `src/index.ts`。当前全库 419 用例。
- **单元格模型预计算**：Calendar 42 格、Tree 可见行都先 `$derived.by` 算成渲染模型数组（含三态），each 里不再需要 `{@const}`（runes 模式已弃用）。
- **Svelte 原生 onchange ≠ React onChange**：Svelte `onchange` 是原生 change 事件（blur 才触发）。手输类输入（DatePicker/DateRangePicker 手输草稿）必须用 `oninput`。此前 Search 是经 Input 的 onchange prop（Input 内部在 oninput 里手动回触）才工作。
- DatePicker/TreeSelect/Cascader 的 combobox/treeitem 都要满足 svelte-check 的必需 aria 属性：combobox 需 `aria-controls`（给 Floating 传 id 再接上）；cascader treeitem 补了 `aria-selected`（高亮/路径项 true，其余 false）。
- Cascader 键盘右键进子级：React 用 flushSync 同步提交 DOM 后再聚焦新列——Svelte 直接用 `svelte` 包导出的 `flushSync`（列状态更新包进去，模板无需改）。
- Table：列设置经内嵌 Dropdown（items 用 `.map((key): DropdownItem | null => ...)` 显式返回类型 + filter 判空，checkIcon snippet 按条件挂 icon）；固定列偏移测量 `$effect` 读 `orderedColumns.length` 纳入依赖、`typeof ResizeObserver === "undefined"` 时只测一次；虚拟滚动的占位行 style 用 helper 出字符串。
- Tree 测试注意：Svelte 保留模板空白，li 的 textContent 带换行——断言用 `textContent?.includes(...)` 而非全等。

### 杂项批次（任务 #10，含测试）
Anchor / Carousel / Image / TimePicker / BackTop / FloatButton(+Group) / Banner 共 7 个，全部登记 `src/index.ts`。当前全库 450 用例，68 个导出组件全部迁完。
- **Anchor 高亮被滚动联动抢走**：Svelte effect 会追踪闭包内读到的 `$state`——`onScroll` 里比较 `current` 会让 effect 随点击重跑、联动高亮覆盖点击高亮。修法：非响应式快照 `let currentRef`（加 state_referenced_locally ignore）参与比较，`current` 只用于模板渲染。
- **Carousel 自动播放测试不用 fake timers**：劫持 `window.setInterval` 收集回调手动 tick（顺带断言传入 interval=1000 被抬到 5000）；暂停 = effect 清理掉 interval → map 空 → tick 无效。组件里 interval 回调读 `index` 是异步执行、不被 effect 追踪，无需 ref。
- **Carousel slides 用 `Snippet[]`**：ReactNode 数组的对应物；harness 里声明 s1/s2/s3 snippet 后以数组传入。
- **FloatButton disabled 不触发点击**在 Svelte 测不了：jsdom `fireEvent.click` 直接派发事件绕过原生 disabled（React 是合成事件层拦截）。按 Button 测试惯例改断言 `toBeDisabled()`。
- TimePicker 手输经 `oninput`（同 DatePicker）；combobox 补 `aria-controls`（双 id 空格分隔）；listbox 容器补 `tabindex={-1}`。
- Image 重试重挂图片用 `{#key attempt}`；Carousel 的 section 去掉冗余 role="region"（aria-label 即隐式 region，role 查询仍可达）。

### 收尾（任务 #11）
- `dev/` playground：`index.html + main.ts + App.svelte` 渲染全部 68 个导出组件（对照 React 版 dev/main.tsx），`npm run dev` 后访问 `/dev/`；深浅主题切换、状态联调、表格列设置持久化都可用。vite dev server 已实测编译渲染正常。
- `README.md`：安装用法、组件清单、与 React 版的 API 差异（snippet 化、$bindable、事件命名、onchange 语义、id 自增）。
- 本文档为终稿。

## 3. Svelte 版约定（写新组件必读）

1. **组件模式**：`<script module lang="ts">` 放公开类型（`export interface XxxProps`，需 `extends Record<string, unknown>` 以支持 rest 透传）+ 模块级计数器；`<script lang="ts">` 放实例逻辑。导出统一 `export { default as X } from "..."` + `export type { XProps } from "..."`。
2. **forwardRef → `ref = $bindable(null)`** prop，元素上 `bind:this={ref}`。
3. **回调 props 用 onXxx**（onclick/onchange/onclose），Svelte 事件属性同名；往 helper 传回调必须用箭头函数包裹（`(n, p) => onchange?.(n, p)`），否则 `state_referenced_locally` warning。
4. **只读一次的 prop**（idProp/defaultValue/defaultPressed 等）引用时加 `// svelte-ignore state_referenced_locally`；id 用 `const id = $derived(idProp ?? autoId)`。
5. **children 是 Snippet**：`children?: Snippet`，渲染 `{#if children}{@render children()}{/if}`；图标类 prop 也是 Snippet。文案类属性用 `FieldContent = string | Snippet` 双形态。
6. **测试必须走 harness 组件**（`*.test.harness.svelte`，文件名含 `.test.`，构建时会从 dist 删除）：snippet 无法经 render props 传入。`render(Harness, { props })`；**rerender 的参数是裸 props 对象**（`await rerender({ checked: false })`，不是 `{ props }`）。
7. **Svelte 5 保留模板空白**：相邻内联元素之间的换行会进 DOM 文本。影响可访问名称拼接时（如 Tag 的「山水12」）必须把相邻节点压到同一行。
8. **children 判空**：`children != null` 判断的是「有没有传 snippet」，harness 里要用 `{#if cond}<Comp>{text}</Comp>{:else}<Comp />{/if}` 才能让「无 children」分支可达。
9. **受控 value**：`{...value !== undefined ? { value: String(value) } : {}}` + oninput 里同步回写 DOM（对齐 React 受控语义）；非受控 defaultValue 用 attachment 挂载时写一次。
10. **样式文件不写在组件里**：CSS 原样复用 React 版（已拷贝到对应目录），每个组件目录只有 `.svelte` + `*.test.*`；新组件不需要动 style.css（已经全部登记）。
11. **`{@render}` 语法是 `{@render expr()}`**：不能写 `{@render(expr)}`（解析报 Expected whitespace，且会让整个组件的 default/类型导出失效，index.ts 连锁报「no exported member」）。
12. **`.svelte` 组件只有 default 导出**：测试里 `import List from "./List.svelte"`，不能 `import { List }`（会拿到 undefined，mount 报 `Cannot use 'in' operator to search for 'default'`）。
13. **`{@const}` runes 模式已废弃**：each 块内的中间量用 script 里的 helper 函数（如 `statusOf(item, index)`、`isOpen(item)`）或内联表达式替代。
14. **可选 snippet 判空**：`{#if xxx}` 判断的是「有没有传 snippet」，空 snippet 也算传了。harness 里可选 snippet（title/description/action 等）必须按「传/不传」分支渲染不同形态的组件（如 Empty harness 是 2×2×2 组合、Result 是 3+1 分支），否则默认文案 / 无操作区等分支不可达。
15. **Svelte style 属性只接受 string**：React 版传 CSSProperties 对象的地方要转字符串（自定义属性 `--x: y` 直接模板字符串拼接即可）。
16. **测试里 `.svelte` 导入只有 default**；`panelAt(...)` 之类 helper 返回 `NodeList[index]` 要加 `!`（noUncheckedIndexedAccess 开启）。
17. **按需样式依赖从组件 import 推导**：`scripts/build-entries.mjs` 只扫 `import ... from "./../*.svelte"` 的非 type 引用。组件模板里**不要手写别的组件的 `ax-*` 类名**来代替引入该组件——那样按需样式不会带上对方 CSS；确实要用就 `import` 并使用该组件（`npm run entries` 后已做过类名交叉校验，全库 0 缺口）。同目录多组件共享一份 CSS（Check/Grid/Typography/DatePicker），按需条目会整份带入。
18. **新增/改名导出组件后必须 `npm run entries`**：同步 `src/styles/entries/<Name>.css` 与 package.json 的 `./<Name>` 子路径 exports（生成物不入库）；忘跑会在 build 的 check-exports 报错，verify 也会 warn。`predev`/`pretest`/`build` 已自动串上。
21. **id 引用扫描覆盖全口径**：`src/a11y-refs.test.ts` 除 8 种 aria 引用外，还扫 `label[for]` / `input[list]` / `[form]` / `th/td[headers]` / `[itemref]`，并校验：无空 id、无重复 id、`aria-labelledby`/`aria-describedby` 的目标不得被 `hidden`/`aria-hidden` 隐藏且必须有可访问文本、`aria-activedescendant` 目标不得隐藏。`scripts/check-ssr.mjs` 同时审查 SSR 输出的 aria 引用与 `label[for]`。无 children 的 Button 不输出 `aria-labelledby`（不指向空 label 节点）。
20. **浮层面板惰性渲染，aria 引用只在面板存在时输出**：`Floating` 关闭时不渲染面板，因此指向面板 id 的 `aria-controls` / `aria-describedby` 必须带 `open` / `listOpen` 条件（AutoComplete、Tooltip、Popover 已修）；`src/a11y-refs.test.ts` 对全库做悬空引用与重复 id 扫描（新组件若需 snippet 才渲染，在 `a11y-refs.test.harness.svelte` 补一个 case）。
19. **自动 id 一律 `$props.id()`，禁止模块级自增计数器**：模块计数器在 SSR 下与客户端水化不一致。`$props.id()` 只能出现在组件顶层变量声明初始化器里（`const uid = $props.id();`），不能嵌进模板字符串或函数调用（`$props.id()` 写在模板字符串里会报 `props_id_invalid_placement`）。输入类组件把 `uid` 传给 `useFieldA11y`（`Field.svelte` 的 `options.uid` 必填）。消费方需 Svelte ≥ 5.20（peerDependencies 已收紧）。`Floating` 的 `rootId`、`Button` 的 `labelId`、`CheckGroup` 的 `labelId` 同理。

## 4. 已知小差异（与 React 版）

- Tag 的 closeLabel 默认值是「移除标签」（snippet 无法提取文字），需要读出具体名称时显式传 `closeLabel`。
- CheckGroup 富标签在 Svelte 里经 snippet + aria-labelledby 关联，行为与 React 版一致。
- id 生成已对齐 React `useId` 的 SSR 语义（`$props.id()`），不再是差异项。
- Svelte 版修正了 React 版同源的三处关闭态悬空 aria 引用：AutoComplete 的 `aria-controls`、Tooltip 触发器的 `aria-describedby`、Popover 触发器的 `aria-controls` 仅面板打开时输出；AutoComplete 输入框补上自动 id（`id={inputId}`，与 React 版一致）。
- Svelte 版模态层按打开顺序成栈（`_modal.svelte.ts`）：多层同时打开（Modal 上叠 Drawer / 嵌套弹窗）时只有最上层持有焦点陷阱并响应 Esc、滚动锁按层数计数；React 版两层各自 `focusin` 陷阱会互相把焦点抢回导致死循环。
- Modal/Drawer 新增 `aria-label`（无 `title` 时提供 dialog 的可访问名称）；无 children 的 Button 不再输出指向空节点的 `aria-labelledby`。两项均为 Svelte 版先修的改进，React 版尚无。

## 5. 剩余待办

全部 11 个任务 + 极简主题 + 文档站 + 按需引入 + SSR 稳定 id 已完成。唯一可选后续：
- 发布到 npm（需要 npm 账号与发布凭据，需用户操作）。

### 第二轮全局扫描：扩展 idref 口径 + 修复 SSR 冒烟假通过（2026-12-31）
- **动机**：上一轮只扫了 8 种 aria 引用；本轮把引用口径扩到原生 idref（label[for] / list / form / headers / itemref），并检查「引用目标存在但不可用」的情况（被 hidden / aria-hidden 隐藏、文本为空、空 id / 重复 id）。
- **扫描扩展**（`src/a11y-refs.test.ts`，134 → 150 场景，~1.5s）：新增 16 个交互/状态场景（Select 选中后关闭、Cascader 逐级展开第二列、TreeSelect 展开并选中、TimePicker 选中、DatePicker 点选日期、DateRangePicker 选半程+悬停、AutoComplete 选中关闭、Tooltip 焦点打开再失焦、Search 清除、Upload 三态文件列表、Table 列设置浮层、Input/InputNumber 显式 id + error、Modal/Drawer 无标题带 aria-label、Harness Field 的 label[for] 关联、Harness Form 错误态）。结果：**150 场景 0 问题**（上一轮修完后本就干净，本轮未再发现悬空引用）。
- **发现并修复 1 处「引用目标文本为空」**：无 children 的 `<Button />` 仍输出 `aria-labelledby` 指向空 label span（可访问名称实际为空）。改为 `children != null` 才输出 labelledBy；空按钮 + loading 时名称回落到内容里的播报文案。React 版同源写法未改。补齐 Button 单测。
- **SSR 冒烟假通过的修复（重要）**：Svelte 5.63 的 `render()` 返回惰性 RenderResult，**必须读 `.body` 才真正执行组件渲染**；`scripts/check-ssr.mjs` 之前只调 `render()` 不读 body → 实际从未渲染，83/83「通过」为假阳性。现改为读取 `const { body } = render(...)`：立刻暴露 11 个组件的最小 PROPS 不完整（Banner/FloatButton/FloatButtonGroup/Tooltip/Popconfirm/Popover/Dropdown 需要 snippet 字段、Breadcrumb/List/Timeline 项用 `title` 而非 `label`/`content`、Carousel 需要 `slides`、Tree/TreeSelect/Cascader/Transfer 数据字段名），已全部补进 PROPS（snippet 用 `createRawSnippet`）。
- **SSR 引用审查**：`check-ssr.mjs` 现在对每个导出的 SSR HTML 用 JSDOM 解析，审查重复/空 id、8 种 aria 引用悬空与未定义值、`label[for]` 悬空（Field 的 PROPS 配了对应 input）；结果 83/83 无问题，并顺带验证惰性 body 真实渲染通过。
- **顺带改进**：Modal/Drawer 支持 `aria-label`（无 title 时 dialog 有名称；有 title 时 title 优先），补单测；扫描场景改为无标题带 aria-label。
- **验证**：`npm run check` 全绿（verify 0/0、svelte-check 0/0、69 文件 464 测试、build 入口自检、SSR 冒烟 + SSR 引用审查），docs:build 通过。

### 全库 aria 引用扫描 + 多层模态栈（2026-12-31）
- **动机**：上一轮只审计了打开态场景（Modal/Drawer + 12 个 aria 引用），本轮把扫描扩展到全库所有组件与状态，确认关闭态与双实例没有漏网。
- **审计测试**：`src/a11y-refs.test.ts` + `a11y-refs.test.harness.svelte`（遗留为正式测试，约 1.8s）。134 个场景 = 全量 83 导出静态渲染（含 a11y 文案 props）+ 输入类 error/helper/count 组合 + Select/DatePicker/DateRangePicker/TimePicker/Cascader/TreeSelect/AutoComplete 的关闭态与打开态（`must()` 断言面板真的打开了）+ Tooltip/Dropdown/Popover/Popconfirm 关闭/打开 + Floating/Modal/Drawer/Toast/Notification 打开 + Tabs/Accordion/Tree/Menu/Image 预览/Table + 双实例同屏。每场景扫描 8 种引用型 aria 属性（labelledby/describedby/controls/owns/activedescendant/details/errormessage/flowto）：引用 id 必须存在于同一 document、无重复 id、无空/undefined 引用。
- **发现并修复 3 处关闭态悬空引用**（均为 React 版同源写法）：
  - AutoComplete：`aria-controls={listboxId}` 常驻但 listbox 只在 `listOpen` 时渲染 → 改 `aria-controls={listOpen ? listboxId : undefined}`；顺手修 input 用 `{id}` 未用 `inputId` 的迁移遗漏（无 id 时输入框没有 id，React 版是 `id={inputId}`）。
  - Tooltip：`TooltipTriggerArgs["aria-describedby"]` 常驻 tooltipId → 改 `string | undefined`，仅 `open` 时返回 tooltipId。
  - Popover：trigger 的 `controls` 只判断 title 存在 → 加 `openState.value` 条件（关闭态面板不渲染）。
- **顺带修复：多层模态同时打开会死循环**。双实例场景里两个 Modal 同开触发 jsdom `RangeError: Maximum call stack size exceeded`（两个 trapFocus 的 document focusin 监听互相把焦点拉回自己面板）。`_modal.svelte.ts` 改为模块级层栈：`syncFocusTrap()` 只让栈顶层持有 trap（下层临时释放），Esc 只由栈顶层处理（面板 keydown 与 document keydown 均判断），滚动锁计数 `scrollLockCount` 到全部关闭才释放；顶层关闭后下层 trap 自动恢复。单层行为与原来一致。
- **单测补充**：AutoComplete 关闭态无 aria-controls / 打开后指向 listbox 且 activedescendant 命中选项；Tooltip 关闭态无 aria-describedby；Popover 关闭态无 controls、打开后指向面板、再关又移除；`_floating.test.ts` 新增「多层同时打开：仅最上层持有焦点陷阱与 Esc，全部关闭才恢复滚动」。
- **验证**：`npm run check` 全绿（verify 0/0、svelte-check 0/0、69 文件 461 测试、build 入口自检、SSR 83/83），docs:build 通过。

### SSR 稳定 id 与测试提速（任务 #15）
- **id 迁移**：20 个组件 / 工具从模块级自增计数器改为 `$props.id()`（Button、CheckGroup、Floating、TimePicker、Input、Textarea、DatePicker、DateRangePicker、TreeSelect、Cascader、Tabs、Drawer、Tooltip、AutoComplete、Accordion、Segmented、InputNumber、Popover、Modal、Field）。`Field.svelte` 的 `useFieldA11y` 增加必填 `uid`，由 Input/Textarea 传入 `$props.id()`。SSR 下 id 形如 `ax-input-s1`，`aria-describedby` 等关联一致。
- **SSR 冒烟脚本**：`npm run check:ssr`（`scripts/check-ssr.mjs`）用 `vite build --ssr` 打 `src/index.ts` + `svelte/server` 的 `render`，对 83 个导出逐个用最小 props 渲染（注：当时未读 `render()` 返回的惰性 `.body`，实为假通过；已在「第二轮全局扫描」小节修正并补齐 PROPS）（组件的最小 props 字典在脚本 `PROPS` 里，新增组件缺必填 props 会在这里报错，补一条即可）；构建产物落 `.ssr-check/`（已 gitignore，跑完清理，约 2s）。`$props.id()` 的 `const uid = $props.id()` 必须是顶层变量声明，写在模板字符串或函数调用里会报 `props_id_invalid_placement`。
- **测试提速**：`vitest.config.ts` 加 `pool: "vmThreads"`（仍按文件隔离）——68 文件 454 用例从 ~122s 降到 ~18s。注意 `--isolate=false` 有跨文件状态污染（20 个用例失败），不可用。
- **peerDependencies**：svelte 收紧为 `^5.20.0`（`$props.id()` 起始版本）。
- **typecheck 顺手修复**：`src/vite.ts` 3 处 `noUncheckedIndexedAccess` 报错（`m[2]`/`split()[0]` 可能 undefined）。
- 新增 `npm run check`：`verify → typecheck → test → build → check:ssr` 一键全查（约 45s）。

### 按需引入（任务 #14）
- **现状基线**（Vite 8 消费沙盒实测）：主入口 JS 可被 tree-shake（只 import Button 时产物无其他组件代码，只剩 Button + Svelte runtime）；但样式是全量 `style.css` 157.6 kB（gzip 29.9 kB）。
- **方案**：
  - 组件子路径 `@weui-skill/svelte/<Name>` → `dist/src/components/.../*.svelte`（svelte 源码，使用方打包器编译）+ `dist/types/.../*.d.svelte.ts`；exports 三个条件 `types` / `svelte` / `default`。
  - 每组件样式 `@weui-skill/svelte/styles/<Name>.css` → `dist/src/styles/entries/<Name>.css`（由 exports 通配 `./styles/*.css` 映射），内容 = `base.css` + 组件 import 依赖闭包的 CSS（先依赖后自身）+ 自身。示例：Button → base + Spinner + Button；Popconfirm → base + Floating + Button + Spinner + Icon + Popconfirm。
  - **实测**：按需 Button 18.5 kB、Popconfirm 20.6 kB（均含主题 + base）；tsc 解析 `@weui-skill/svelte/Button` 类型通过。
  - 主题（`themes/*.css`）不拆：CSS 变量定义，全量引一份（song-aesthetic / minimal 任选）。
- **实现**：`scripts/build-entries.mjs`（`npm run entries`）解析 `src/index.ts` 的 default 导出 + 各组件 svelte import 闭包 → 写 `src/styles/entries/`（生成物 gitignore）+ 重写 package.json 的 exports 组件段；`build` 串上 themes + entries；`predev`/`pretest` 同步生成；`check-exports.mjs` 校验 index 导出 ↔ exports 子路径 ↔ dist 文件 ↔ 条目内 @import 目标；`verify-css.mjs` 对 entries 做过期 warn。
- **交叉校验**：用脚本核对所有组件模板中用到的其他组件 `ax-<prefix>__` 类名，均在各自按需条目 CSS 中（0 缺口）。
- 文档：README「按需引入」章节 + docs QuickStart「按需引入」小节。

### 按需引入自动化：Vite 插件（任务 #18，2026-12-31 完成）
- **动机**：与 Vue（`WeuiVueResolver`）/ React（`weuiReactStyles()`）对齐——Svelte 仓此前只有手写子路径 + 手写样式；现补上 Vite 插件自动按需。
- **插件（`src/vite.ts` → `dist/src/vite.js` + `dist/types/vite.d.ts`，导出 `./vite`）**：`weuiSvelteStyles()`。
  - 必须 `enforce: "post"`：`.svelte` 由 `@sveltejs/vite-plugin-svelte` 编译成 JS，插件要在编译产物（仍是 ESM import）最前面补 `import "@weui-skill/svelte/styles/<Name>.css"`；用户配置里放 `svelte()` 之后。
  - 识别两类运行时引入：主入口具名 `import { Button, Popconfirm as P, type ButtonProps } from "@weui-skill/svelte"`（跳过 `import type`、内联 `type` 说明符、别名取原名）与子路径默认 `import Button from "@weui-skill/svelte/Button"`（`import type` 不注入）。
  - 样式是否存在用 `this.resolve(...)` 判断 → 非组件导出（`applyTheme` 等）自然不注入；主题不注入（入口引一次）。
  - 跳过 `node_modules`、虚拟模块、带 `?` 的样式子请求（`Foo.svelte?svelte&type=style`）。
- **exports**：`scripts/build-entries.mjs` 的 `buildExportsMap` 增加 `./vite`（types + import），其余段不变；`check-exports` 通用校验自动覆盖。
- **实测（独立 Vite 8 + Svelte 5 消费工程，CSS 已压缩；含主题 song-aesthetic 与 base）**：
  - 全量 `style.css`：114.03 kB（gzip 15.61）；JS 48.84 kB（gzip 19.02）。
  - 手动子路径 Button：CSS 11.27 kB（gzip 3.18），与插件 `import Button from "@weui-skill/svelte/Button"` 完全一致。
  - 插件主入口 Button + Popconfirm：CSS 12.65 kB（gzip 3.46），JS 56.11 kB（gzip 21.53）；仅含 button / popconfirm / floating / spinner 类名，无 table/tree/modal 等未用组件。
  - dev server 实测：`/variants/plugin-root.svelte` 编译产物首行即注入两条样式 import，服务正常。
- **单测**：`src/vite.test.ts` 4 例（具名+别名+类型跳过、子路径默认引入、type/依赖/样式子请求/无关代码返回 null、重复去重）。
- **文档**：README 按需引入改为「Vite 插件自动按需（推荐）+ 手动子路径」并更新体积实测；docs QuickStart 按需小节加插件配置代码块。
- **备注**：README 旧体积数字（157.6 kB）是未压缩样式口径；本次统一改为「消费端生产构建、CSS 已压缩、含主题与 base」口径（全量 114.0 kB / gzip 15.6），README 与 QuickStart 已同步。

### 极简主题（任务 #12）
- `tokens/minimal/theme.css`：固化自规范包 `styles/minimal/preview/theme.css` 的 `:root` + `[data-theme="dark"]` 两块；补了组件 CSS 消费但预览源没有的 `--radius-none`。
- `src/styles/recipes/minimal.css`：与 song-aesthetic **同一组变量名**（组件 CSS 主题无关），只换取值——0 圆角、无阴影（elevation 全 transparent）、字距 0.08em、Spinner 换 `ax-pulse` 不旋转、Input 聚焦换 border-strong 等，取值全部来自 minimal style.md 的组件表。
- `scripts/build-themes.mjs` 的 `STYLE_NAMES` 加入 `"minimal"`；`npm run themes` 生成两份主题；`exports./themes/*` 是通配映射，无需改 package.json。

### 文档站（任务 #13）
- `docs/` 独立 vite 入口（`npm run docs` / `docs:build`），hash 路由 SPA，结构与 React 版同构：`registry.ts`（分类）+ `types.ts` + `blocks/`（Demo/CodeBlock/PropsTable/ApiBlocks）+ `Shell.svelte`/`PrevNext.svelte` + 5 个页面 + `content/<分类>.ts` + `docs/demos/<id>.svelte`（66 个）。
- **demo 数据结构的关键差异**：React 版 `DemoDef.render: () => ReactNode`（数据驱动）；Svelte 版改成**每组件一个 demos 组件文件**（snippet 无法经数据传入），`DocEntry.demos: Component`，demo 内用 `<Demo title code>` 包装器逐个演示。
- **docs 的 vite 配置必须强制 runes**：`svelte({ compilerOptions: { runes: true } })`——纯 snippet 无 runes 特性的组件会被自动探测成 legacy 模式编译，混入 `{@const}` 弃用等告警。
- runes 强制后暴露并修掉的点：`class:` 指令在新版 Svelte 已弃用（改 `class={["x", { "is-active": cond }]}`）；`{@const}` 弃用（改 script helper / `$derived`）；`PrevNext` 的 `state_referenced_locally`（改 `$derived`）；`Shell.svelte` 的相对导入是 `../src`（docs/ 一层）而 demos 是 `../../src`（demos/ 两层）。

**每完成一批的固定检查**（在 WeUI-svelte 目录下）：
```bash
npm run verify        # 0 errors, 0 warnings
npm run typecheck     # svelte-check 0 errors 0 warnings
npm run test          # 全过
npm run build         # 入口自检通过
```

## 6. 环境备忘

- Node 22.23.4。
- **Bash 工具每次调用 cwd 都会重置到工作区根目录**，所有命令必须 `cd /Users/klausj/learning/dev/skill/WeUI-svelte && ...`；否则 npm 会摸到根目录（曾误装出根级 package.json + node_modules，已清理）。
- `npx vitest` 会扫到整个工作区（还有 WeUI-react / WeUI-vue 两个仓库在旁边），必须先 cd；优先 `npm run test`。
- `.svelte.test.ts` 不会被 vite-plugin-svelte 编译（匹配的是 `*.svelte.ts` 后缀），runes 测试走 harness 组件方案。
- jsdom 无 scrollIntoView（React 版经验，后续 Calendar/Anchor 相关用例注意挂桩）。

### 按需插件健壮性优化（2026-12-31）

- `src/vite.ts` 改为语句级解析（与 React 插件同一套思路）：跨行具名引入、子路径默认导入都能识别；补齐子路径再导出 `export { default as B } from "@weui-skill/svelte/Button"`；`import type` / 纯 type 说明符（含子路径 `import type { ButtonProps } from "@weui-skill/svelte/Button"`）不再注入。
- `src/vite.test.ts` 增到 5 例；verify 0/0、svelte-check 0/0、build 通过；消费端端到端复测 CSS 体积不变（子路径 Button 11.27 kB、主入口 Button+Popconfirm 12.65 kB）。

### 按需插件 sourcemap 行号偏移修复（2026-12-31）

- `src/vite.ts` 原返回 `map: null`，注入 2 行样式 import 后行号整体偏移；改为 `prependLines` 生成逐列 identity sourcemap（注入行无映射，原文每字符映射到偏移 N 行的同列），与 vite-plugin-svelte 的 map 经 Vite 合并后映射不再丢失。
- 实测（dev server `transformRequest` + trace-mapping）：有无插件对照映射行一一对应且整体偏移 +2（gen 25→orig 5、gen 46→orig 6，与无插件基线 gen 23/44 一致），合并后保留全部 9 条映射。单测增到 6 例；全量 68 文件 / 456 用例通过，verify 0/0、svelte-check 0/0、build + 入口自检通过。

### 映射保留回归校验（2026-12-31）

- `src/vite.test.ts` 新增真实 Vite 管线合并用例（`createServer` + 假上游编译器产出只在高列的 map），断言注入后 `render(Button)` 的列映射仍指向原文件对应行列；退化为行首映射会失败。测试文件改用 `// @vitest-environment node`（避免 vmThreads/jsdom 下 Vite 调 `setTimeout().unref` 报错）。
- 测试数 68 文件 / 457 用例；svelte-check 0/0。
