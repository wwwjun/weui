# @weui-skill/vue · 宋代美学 Vue3 组件库

> `@weui-skill/react`（同仓 `packages/react`）的 Vue3 版本：**66 个组件，覆盖 WeUI-skill 规范 58 类组件契约的全部 58 类**。
> 与 React 版**共用同一套 CSS 与 `ax-` BEM 类名**：样式与主题由 `packages/styles` 单一来源同步，视觉完全一致；样式只引用语义 token，换风格只换主题文件；深浅模式只换 token 值，不改布局、间距、字号与结构。

本包位于 weui monorepo 的 `packages/vue`：组件实现、测试与构建在此包；设计规范（`packages/skill/styles/<风格>/style.md` + `packages/skill/references/components.md`）与样式单一来源（`packages/styles`）都在同仓。

## 在线文档

组件库配套文档站（antd 风格：介绍 / 快速上手 / 主题定制 / 组件总览 / 每个组件的实时示例与 API 表），与 React 版同构移植：

- **在线地址（GitHub Pages）**：https://wwwjun.github.io/weui/vue/ （推送 main 后由仓库根 `.github/workflows/pages.yml` 统一构建部署，也可手动触发）
- **WeUI 生态总览**：https://wwwjun.github.io/weui/ （与 React / Svelte / Core / Styles / Skill 一页切换）

```bash
npm run docs -w @weui-skill/vue        # 本地开发（http://localhost:5173）
npm run docs:build -w @weui-skill/vue  # 构建到 packages/vue/docs/dist/
npm run site                           # 仓库根：聚合全部子站到 site/dist/（含本包文档，base=/weui/vue/）
```

源码在 `docs/`：`pages/` 是指南页，`content/` 是按类别组织的组件文档（`basic` / `layout` / `display` / `navigation` / `overlay` / `form` / `complex` / `misc` 共 8 类 66 组件），演示直接引用 `src/` 组件源码实时渲染。API 表按 Vue 版接口编写（v-model / 插槽 / 事件差异均有标注）。子路径部署由根 `scripts/build-site.mjs` 通过 `DOCS_BASE` 注入。

## 安装与用法

包名 `@weui-skill/vue`（尚未发布到 npm，可在仓库内开发与构建）。组件不自带样式，需要引入组件样式和一份主题文件；深浅切换只需在 `<html>` 上改 `data-theme`：

```ts
import { Button, applyTheme } from "@weui-skill/vue";
import "@weui-skill/vue/style.css";
import "@weui-skill/vue/themes/song-aesthetic.css";

applyTheme("dark"); // 只换 token 值，不改布局、间距、字号与结构
```

要在首次渲染前就定好深浅、避免闪烁，把初始化脚本内联到 `<head>` 里（先读本地存储，没有记录时跟随系统偏好；在 Vue 挂载之前执行，所以不能放进组件里）。`themeInitScript()` 从包内导出，产物是一段可内联的脚本字符串，实际做法参考 `dev/index.html` 的 `theme-boot.js`：

```html
<script>
  /* themeInitScript() 的产物：先读 localStorage["ax-theme"]，没有记录时跟随系统偏好 */
</script>
```

### 按需引入

支持三种方式，按需选一种：

**整包入口 + bundler 摇树**（最简单）：包的 `sideEffects` 已声明（仅 css 有副作用），ESM 产物下 webpack / rollup / rolldown 会剔除未用组件的 JS。样式仍是整包一份（108KB，未压缩）。

**深路径**（JS 与样式都真正按需）：每个组件有独立入口与样式模块。样式走 **JS 模块图**（`<Dir>/style` 内部 import base.css、依赖组件的 style 模块与自身 css），多个组件同时按需引入时 bundler 在模块层面自动去重——base.css 与共享依赖（icon / button 等）只打一份，不会随组件数重复：

```ts
import { Button } from "@weui-skill/vue/components/Button";
import "@weui-skill/vue/components/Button/style";   // 样式模块（bundler 去重），不是扁平 css
import "@weui-skill/vue/themes/song-aesthetic.css"; // 主题 token 全项目一份
```

单组件深路径样式约 5KB（含 base）；整包一份 style.css 是 108KB，组件用得越多深路径省得越多。

**resolver 自动按需**（配合 unplugin-vue-components，模板写 `<AxButton>` 即可）：

```ts
// vite.config.ts
import Components from "unplugin-vue-components/vite";
import { WeuiVueResolver } from "@weui-skill/vue/resolver";

export default {
  plugins: [Components({ resolvers: [WeuiVueResolver()] })],
};
```

默认前缀 `Ax` 同时接受 `<AxButton>` 与裸名 `<Button>`；`prefix: ""` 只按裸名匹配，`importStyle: false` 关闭自动样式。`npm run check:on-demand` 会构建真实用例回归验证链路（摇树不含未用组件、深路径体积、多组件样式去重、resolver 契约与产物齐全）。按需入口由 `npm run entries` 依据 `src/index.ts` 自动生成（`predev` / `prebuild` / `pretest` / `pretypecheck` 都会自动执行；生成物已 gitignore，勿手改 `src/components/<Dir>/index.ts`、`style.ts` 与 `src/resolver-map.ts`）。

## API 约定（相对 React 版的差异）

React 版 API 用 `value / defaultValue / onChange`，Vue 版按 Vue 惯例改为：

| 场景 | React 版 | Vue 版 |
| --- | --- | --- |
| 输入类受控 | `value` + `onChange` | `v-model`（Input / Textarea / Checkbox / Switch） |
| 非受控 | `defaultValue` | `defaultValue`（同，未绑定时本地跟随） |
| 命名受控 | `value / onChange` | `v-model:xxx`（如 `v-model:open` / `v-model:selectedKey` / `v-model:value`） |
| Radio 组 | 同 name 一组 | `v-model` 绑定组内选中值，各 `value` 指定本项取值 |
| Tag 可勾选 | `pressed / defaultPressed / onPressedChange` | `v-model:pressed`（未绑定用 `defaultPressed`） |
| 事件 | `onClose / onClick` | `@close / @click` |
| 触发器（浮层类） | `trigger={<Button />}` 自动注入状态 | `#trigger` 插槽，slot props `{ open, toggle }` 自行绑定 |
| 插槽 | `label / prefix / suffix / icon` props | `#label / #prefix / #suffix / #icon / #iconAfter` 具名插槽 |
| 其余类名、尺寸档、变体、a11y 结构 | `ax-` BEM + `size` / `variant` | 与 React 版完全一致 |

## 已实现组件

- 基础：Button、Link、Spinner、Input、Textarea、Checkbox（含 CheckGroup）、Radio、Switch、Tag、Divider、Icon
- 排版与布局：Title、Text、Paragraph、Code、Mark、CopyButton、Space、Row、Col、Layout（Header / Sider / Content / Footer）
- 展示：Avatar（含 AvatarGroup）、Badge、Card、Alert、Empty、Kbd、List、Accordion、Steps、Progress、Skeleton、Statistic、Timeline、Descriptions、Result
- 导航：Tabs、Breadcrumb、Pagination、Menu、Anchor（滚动联动高亮）
- 浮层与反馈：Dropdown、Tooltip、Popover、Popconfirm、Select、Modal、Drawer、Toast、Notification
- 表单与选择：Segmented、Rate、Slider、InputNumber、Search、AutoComplete、Upload、Form（含 FormGroup）、Field
- 复杂控件：Calendar、DatePicker、DateRangePicker、Tree、TreeSelect、Cascader、Transfer、Table（含排序 / 树数据 / 虚拟滚动 / 列设置持久化）
- 其余：Carousel（自动播放 / 暂停）、Image（失败重试 / 预览）、TimePicker（时 / 分双列面板）、BackTop、FloatButton（含 FloatButtonGroup）、Banner（关闭偏好持久化）

## 约定

- **主题文件由 token 源生成，不手改**：`npm run themes` 把 `tokens/song-aesthetic/theme.css`（固化自 WeUI-skill 规范包，取值唯一来源是规范 style.md 的 Token 表）与组件变量 `src/styles/recipes/song-aesthetic.css` 合成为 `src/styles/themes/song-aesthetic.css`（生成物不入库，开发、测试、构建前都会自动重新生成）。**规范包升级 token 后需同步 `tokens/<风格>/theme.css`，再重新生成主题**。
- **样式只写一份，且只引用语义 token**（如 `var(--color-action)`），不写字面色值、阴影和字面尺寸。`npm run verify`（`scripts/verify-css.mjs`）会逐条声明检查，违反即报错；组件样式引用的变量如果在主题里没有定义，同样报错。
- **每个组件一个目录**：`src/components/<Name>/` 下放组件实现、样式和测试。
- **命名沿用规范包 `references/implementation.md`**：`ax-` 前缀 + BEM 类名、`is-*` 状态类、`size` / `variant` 属性。颜色语义直接使用规范里的变体名（如 Button 的 `primary | secondary | ghost | danger`）。
- **按需入口是生成物**：`scripts/build-entries.mjs` 解析 `src/index.ts` 生成每组件 `index.ts`、按需样式与 `src/resolver-map.ts`，并同步 package.json 的 exports 子路径。新增导出只需改 `src/index.ts`，prebuild 自动同步。
- **构建后自检入口**：`npm run build` 会核对包的入口与导出映射都指向实际存在的文件，否则构建失败；`npm run check:on-demand` 额外构建真实用例验证按需引入链路。

## 开发

在 monorepo 根目录执行（或进入 `packages/vue` 后去掉 `-w @weui-skill/vue`）：

```bash
npm install                              # 根目录安装全部 workspace 依赖
npm run themes -w @weui-skill/vue        # 生成主题文件
npm run entries -w @weui-skill/vue       # 生成按需引入入口（predev / prebuild 自动执行）
npm run verify -w @weui-skill/vue        # 组件样式校验
npm run dev -w @weui-skill/vue           # 开发预览（dev/ playground）
npm run docs -w @weui-skill/vue          # 文档站本地开发
npm run docs:build -w @weui-skill/vue    # 文档站构建到 docs/dist/
npm run typecheck -w @weui-skill/vue     # 类型检查（vue-tsc，当前有既有类型错误待修）
npm run test -w @weui-skill/vue          # 单元测试
npm run build -w @weui-skill/vue         # 构建、生成类型声明并自检入口
npm run check:on-demand -w @weui-skill/vue  # 按需引入链路回归
```

## 尚未实现

- 极简风格主题（规范包已有极简风格定义，`tokens/` 下补 token 源与 recipes 即可）。
- 发布到 npm。

规范与设计决策的完整交接记录见 [PROGRESS.md](./PROGRESS.md)。
