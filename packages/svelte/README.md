# WeUI-svelte · 宋代美学 Svelte 5 组件库

> 本包位于 weui monorepo 的 `packages/svelte`，是 React 版 [`../react`](../react) 的 Svelte 5 + runes 全量移植：**68 个导出组件与 React 版一一对应**，CSS 由 `packages/styles` 单一来源同步（不重写样式），逻辑层按 Svelte 组件模型重写。
> 样式只引用语义 token，换风格只换主题文件；深浅模式只换 token 值，不改布局、间距、字号与结构。

## 在线文档

- **在线地址（GitHub Pages）**：https://wwwjun.github.io/weui/svelte/ （推送 main 后由仓库根 `.github/workflows/pages.yml` 统一构建部署，也可手动触发）
- **WeUI 生态总览**：https://wwwjun.github.io/weui/ （与 React / Vue / Core / Styles / Skill 一页切换）

文档站源码在 `docs/`（Vite 独立应用）：`npm run docs -w @weui-skill/svelte` 本地开发（http://localhost:5173），`npm run docs:build -w @weui-skill/svelte` 构建到 `packages/svelte/docs/dist/`；`npm run site`（仓库根）会把本包文档以 `/weui/svelte/` 为 base 聚合进 `site/dist/`。演示直接引用 `src/` 组件源码实时渲染。

## 安装与用法

包名 `@weui-skill/svelte`（尚未发布到 npm，可在仓库内开发与构建）。组件不自带样式，需要引入组件样式和一份主题文件；深浅切换只需在 `<html>` 上改 `data-theme`：

```svelte
<script>
  import { Button, applyTheme } from "@weui-skill/svelte";
  import "@weui-skill/svelte/style.css";
  import "@weui-skill/svelte/themes/song-aesthetic.css";

  applyTheme("dark"); // 只换 token 值，不改布局、间距、字号与结构
</script>

<Button variant="primary" size="md">保存</Button>
```

要在首次渲染前就定好深浅、避免闪烁，把初始化脚本内联到 `<head>` 里（先读本地存储，没有记录时跟随系统偏好；在组件挂载之前执行）：

```html
<script>
  import { themeInitScript } from "@weui-skill/svelte";
  // SvelteKit 里用 {@html themeInitScript()} 注入 app.html
</script>
```

## 按需引入（可选）

主入口 + 全量样式最简单；如果更在意首屏体积，推荐用 **Vite 插件自动按需**（JS 与 CSS 都只打入用到的组件），也可手动写**组件子路径** + **单组件样式**。

### Vite 插件自动按需（推荐）

```ts
// vite.config.ts —— 插件要放在 svelte() 之后（内部以 post 阶段在编译产物上补样式 import）
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { weuiSvelteStyles } from "@weui-skill/svelte/vite";

export default defineConfig({ plugins: [svelte(), weuiSvelteStyles()] });
```

```svelte
<script>
  import { Button, Popconfirm } from "@weui-skill/svelte"; // 主入口具名引入
  // 或 import Button from "@weui-skill/svelte/Button";   // 子路径默认引入，同样会补样式
  import "@weui-skill/svelte/themes/song-aesthetic.css"; // 主题（变量）仍需引一份
</script>

<Button variant="primary" size="md">保存</Button>
```

插件扫描源码里对 `@weui-skill/svelte` 的两类运行时引入并注入对应的 `styles/<导出名>.css`：主入口具名引入（`import { Button, Popconfirm as P, type ButtonProps }`，跳过 `type` 说明符与非组件导出）与组件子路径默认引入（`import Button from "@weui-skill/svelte/Button"`）。样式是否存在由 Vite 解析器判断，因此 `applyTheme` 等非组件导出不会被误注入；主题不注入，仍需在应用入口引一次。插件只针对 Vite（其他打包器用下面的手动方式）。

### 手动：组件子路径 + 单组件样式

```svelte
<script>
  import Button from "@weui-skill/svelte/Button";
  import "@weui-skill/svelte/styles/Button.css"; // base + 依赖链（Button → Spinner）的样式
  import "@weui-skill/svelte/themes/song-aesthetic.css"; // 主题（变量）仍需引一份
</script>

<Button variant="primary" size="md">保存</Button>
```

- **组件子路径**：`@weui-skill/svelte/<导出名>`，与主入口的每个命名导出一一对应（`Button`、`Popconfirm`、`DateRangePicker`、`FloatButtonGroup`、`Portal` 等 83 个导出名），指向 `dist/src/` 下的 Svelte 5 源码（由使用方打包器编译）并带完整类型声明。
- **单组件样式**：`@weui-skill/svelte/styles/<导出名>.css`，汇总 `base.css` + 该组件依赖链上的全部组件样式。依赖关系从组件源码的 import 自动推导（例如 `Popconfirm` 自动带上 Button / Icon / Floating 的样式）；多个组件重复 `@import` 会被打包器去重。
- **体积参考**（Vite 8 消费端生产构建实测，CSS 已压缩）：全量 `style.css` = 114.0 kB（gzip 15.6 kB）；`Button` 按需 = 11.3 kB（gzip 3.2 kB）；插件自动按需 `Button + Popconfirm` = 12.7 kB（gzip 3.5 kB）——以上均含主题与 base，产物中不含未用到组件的类名。主入口的 **JS 本身可被 tree-shake**（命名导入不会打入其他组件），全量与按需的区别主要在 CSS。
- **主题不拆**：`themes/<风格>.css` 是 CSS 变量定义，按需引入时仍全量引一份（`song-aesthetic` 或 `minimal`）。
- **维护**：新增 / 改名导出组件后运行 `npm run entries`，会重写 `src/styles/entries/` 并同步 `package.json` 的 exports 组件子路径段与 `./vite` 插件入口（生成物不入库；`predev`、`pretest`、`build` 会自动执行）。`npm run verify` 会提示生成物过期，`npm run build` 的入口自检会校验每个按需入口及其 `@import` 目标都真实存在。插件的单测在 `src/vite.test.ts`。

## 已实现组件（与 React 版同清单）- 基础：Button、Link、Spinner、Input、Textarea、Checkbox（含 CheckGroup）、Radio、Switch、Tag、Divider、Icon
- 排版与布局：Title、Text、Paragraph、Code、Mark、CopyButton、Space、Row、Col、Layout（Header / Sider / Content / Footer）
- 展示：Avatar（含 AvatarGroup）、Badge、Card、Alert、Empty、Kbd、List、Accordion、Steps、Progress、Skeleton、Statistic、Timeline、Descriptions、Result
- 导航：Tabs、Breadcrumb、Pagination、Menu、Dropdown
- 浮层：Tooltip、Popover、Popconfirm、Select、Modal、Drawer、Toast、Notification
- 表单与选择：Segmented、Rate、Slider、InputNumber、Search、AutoComplete、Upload、Form（含 FormGroup）、Field
- 复杂控件：Calendar、DatePicker（含 DateRangePicker）、Tree、TreeSelect、Cascader、Transfer、Table（含排序 / 树数据 / 虚拟滚动 / 列设置持久化）
- 其余：Anchor（滚动联动高亮）、Carousel（自动播放 / 暂停）、Image（失败重试 / 预览）、TimePicker（时 / 分双列面板）、BackTop、FloatButton（含 FloatButtonGroup）、Banner（关闭偏好持久化）

## 与 React 版的 API 差异（Svelte 5 组件模型）

- **children / 插槽 → Snippet**：`ReactNode` 类的 props 统一改为 `Snippet`（或 `string | Snippet` 双形态）。图标类、操作区（Card 的 `cover` / `actions`、Result 的 `primaryAction` 等）都用 snippet 传入。
- **无 cloneElement**：触发器改为 snippet 参数注入——Dropdown 的 `trigger` 收 `(open, toggle)`；Tooltip 的 `children` 收事件集与 `aria-describedby`；Popover/Popconfirm 收 `PopoverTriggerArgs`。
- **`ReactNode[]` → `Snippet[]`**：Carousel 的 `slides` 是 snippet 数组。
- **forwardRef → `$bindable` ref**：`bind:ref` 获取元素引用。
- **事件命名**：组件级回调统一小驼峰 `onclick` / `onchange` / `onclose`（数据项里的回调保留 React 名，如 Breadcrumb item 的 `onClick`、Tag 的 `onclose` 以组件定义为准）。
- **原生事件语义**：Svelte 的 `onchange` 是原生 change（blur 才触发）；受输入驱动的场景（Search / DatePicker / TimePicker 手输）组件内部已用 `oninput` 处理，对外回调用 `onchange` 保持 React onChange 语义的钩子（如 Input 的 `onchange` 每次输入都触发）。
- **自动 id 基于 `$props.id()`**：与 React `useId` 对应，SSR 与客户端水化结果一致；需要时仍可显式传 `id` 覆盖。全库 83 个导出已通过 `svelte/server` 真实渲染冒烟（读取 `render()` 的惰性 `body`）并审查 SSR 输出无悬空/重复 id（服务端渲染不访问 DOM）。使用方需要 Svelte ≥ 5.20（`peerDependencies` 已声明）。

## 约定

- **主题文件由 token 源生成，不手改**：`npm run themes` 把 `tokens/<风格>/theme.css`（token 源）与组件变量 `src/styles/recipes/<风格>.css` 合成为 `src/styles/themes/<风格>.css`（生成物不入库，开发、测试、构建前都会自动重新生成）。**规范包升级 token 后需同步 `tokens/<风格>/theme.css`，再重新生成主题**。
- **两套主题已实现**：`song-aesthetic`（宋代美学）与 `minimal`（极简主义：黑白灰 + 单一状态色、0 圆角、无阴影）；引入对应的 `@weui-skill/svelte/themes/<风格>.css` 即整套切换，组件样式不动。
- **按需入口由脚本生成，不手改**：`npm run entries` 解析 `src/index.ts` 的 default 导出与组件间的 import 依赖，生成 `src/styles/entries/<Name>.css` 并同步 `package.json` 的 exports 组件子路径段（`./<Name>` 与 `./styles/*.css`）。新增 / 改名导出组件后重跑即可；生成物不入库。
- **样式只写一份，且只引用语义 token**（与 React 版共享同一套 CSS 原样拷贝）。`npm run verify`（`scripts/verify-css.mjs`）逐条声明检查，违反即报错。
- **自动 id 用 `$props.id()`，不要写模块级自增计数器**：模块计数器在 SSR 下会与客户端水化结果不一致；`$props.id()` 只能作为组件顶层变量声明初始化器调用（`const uid = $props.id();`），不能嵌进模板字符串或函数调用。输入类组件要把 `uid` 传给 `useFieldA11y`（`Field.svelte`）。
- **浮层关闭时不输出悬空 aria 引用**：Floating 只在打开时渲染面板，指向面板 id 的 `aria-controls` / `aria-describedby` 必须带 `open` 条件；`src/a11y-refs.test.ts` 对全库 83 个导出及其开关/交互状态（150 场景）做 id 引用扫描：8 种 aria 引用 + `label[for]` / `list` / `form` / `headers` / `itemref`，校验无悬空/重复/空 id、名称与描述引用目标不被隐藏且有文本（多层 Modal/Drawer 同时打开时按打开顺序成栈，仅最上层持有焦点陷阱与 Esc）。`scripts/check-ssr.mjs` 对 SSR 输出做同样审查。
- **每个组件一个目录**：`src/components/<Name>/` 下只有 `.svelte` 实现与测试；CSS 已全部登记，新组件不需要动 style.css。
- **构建**：`@sveltejs/package` v4，产物固定为 `dist/src`（运行时）+ `dist/types`（声明），`npm run build` 会自检入口与导出映射指向实际文件。
- **命名沿用规范包 `references/implementation.md`**：`ax-` 前缀 + BEM 类名、`is-*` 状态类、`size` / `variant` 属性。

## 开发

在 monorepo 根目录执行（或进入 `packages/svelte` 后去掉 `-w @weui-skill/svelte`）：

```bash
npm install                              # 根目录安装全部 workspace 依赖
npm run themes -w @weui-skill/svelte     # 生成主题文件
npm run entries -w @weui-skill/svelte    # 生成按需引入入口（每组件子路径 + 聚合样式，同步 package.json exports）
npm run verify -w @weui-skill/svelte     # 组件样式校验
npm run dev -w @weui-skill/svelte        # 开发预览（playground 渲染全部导出组件，/dev/ 路径）
npm run typecheck -w @weui-skill/svelte  # svelte-check 类型检查
npm run test -w @weui-skill/svelte       # 单元测试（vitest + @testing-library/svelte，vmThreads 池）
npm run check:ssr -w @weui-skill/svelte  # SSR 冒烟：全量导出逐个用 svelte/server 真实渲染
npm run build -w @weui-skill/svelte      # svelte-package 构建、生成类型声明并自检入口
npm run docs -w @weui-skill/svelte       # 文档站开发预览（http://localhost:5173/，独立入口 docs/）
npm run docs:build -w @weui-skill/svelte # 文档站生产构建（docs/dist/）
npm run check -w @weui-skill/svelte      # 一键全查：verify → typecheck → test → build → check:ssr
```

## 文档站

`docs/` 是与 React 版同构的在线文档（hash 路由 SPA，Svelte 5 实现）：介绍、快速上手、主题定制、组件总览与全部 66 个组件的实时演示 + API 参考。演示与源码全部对齐 Svelte 版 API（snippet 注入、`onclose` 等差异处以 Svelte 版为准）。

## 尚未实现

- 发布到 npm。

规范与设计决策、Svelte 迁移约定（`{@render}` 语法、snippet 判空、受控 value 同步等 16 条）的完整交接记录见 [PROGRESS.md](PROGRESS.md)。
