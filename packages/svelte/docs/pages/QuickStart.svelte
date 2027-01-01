<script lang="ts">
  import CodeBlock from "../blocks/CodeBlock.svelte";

  const installCode = "npm install\nnpm run build   # 产出 dist/（组件 + 样式 + 主题）";
  const usageCode = `import { Button } from "@weui-skill/svelte";
import "@weui-skill/svelte/style.css";
import "@weui-skill/svelte/themes/song-aesthetic.css";

<Button variant="primary" size="md">保存</Button>`;
  const pluginCode = `// vite.config.ts —— 插件放在 svelte() 之后
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { weuiSvelteStyles } from "@weui-skill/svelte/vite";

export default defineConfig({ plugins: [svelte(), weuiSvelteStyles()] });`;
  const demandCode = `import Button from "@weui-skill/svelte/Button";
import "@weui-skill/svelte/styles/Button.css";          // base + Button 依赖的 Spinner 样式
import "@weui-skill/svelte/themes/song-aesthetic.css";  // 主题（变量）仍需引一份

<Button variant="primary">保存</Button>`;
  const themeCode = `import { applyTheme } from "@weui-skill/svelte";

applyTheme("dark");   // 切到深色，并写入 localStorage
applyTheme("light");`;
  const initCode = `import { themeInitScript } from "@weui-skill/svelte";

<!-- index.html -->
<script>\${themeInitScript()}<\/script>`;
</script>

<h1>快速上手</h1>
<p class="doc-lead">
  包名 <code>@weui-skill/svelte</code>（尚未发布到 npm，可在仓库内开发与构建）。
  组件不自带样式，需要引入<strong>组件样式</strong>和一份<strong>主题文件</strong>。
</p>

<h2>安装</h2>
<p>组件库以 npm workspaces 组织在仓库内。在仓库根目录：</p>
<CodeBlock code={installCode} />

<h2>引入样式与主题</h2>
<p>
  使用方引入两份 CSS：<code>@weui-skill/svelte/style.css</code>（组件样式）与
  <code>@weui-skill/svelte/themes/song-aesthetic.css</code>（宋代美学主题，由 token 源生成，不手改）：
</p>
<CodeBlock code={usageCode} />

<h2>按需引入</h2>
<p>
  主入口样式是全量 CSS（生产构建约 114 KB / gzip 约 15.6 KB），JS 可被打包器 tree-shake。
  最省事的是加一个 <strong>Vite 插件</strong>：在 <code>vite.config.ts</code> 的
  <code>svelte()</code> 之后注册 <code>weuiSvelteStyles()</code>（<code>@weui-skill/svelte/vite</code>），
  业务代码照常从主入口具名引入或走组件子路径，插件会自动补上对应组件的按需样式
  （主题仍需引一份，插件不注入）：
</p>
<CodeBlock code={pluginCode} />
<p>
  不用插件（或非 Vite 打包器）时，也可以手动写<strong>组件子路径</strong>与<strong>单组件样式</strong>：
  <code>@weui-skill/svelte/&lt;导出名&gt;</code> 对应主入口的每个命名导出，
  <code>@weui-skill/svelte/styles/&lt;导出名&gt;.css</code> 汇总 <code>base.css</code> +
  依赖链上的组件样式（如 Popconfirm 自动带 Button / Icon / Floating）。
</p>
<CodeBlock code={demandCode} />
<p>
  主题文件是 CSS 变量定义（<code>song-aesthetic</code> 或 <code>minimal</code>），按需引入时仍全量引一份即可；
  多个组件重复 <code>@import</code> 会被打包器去重。实测仅 Button 时 CSS 为 11.3 KB（gzip 3.2 KB，含主题）。
</p>

<h2>深浅模式切换</h2>
<p>
  深浅切换只需在 <code>&lt;html&gt;</code> 上改 <code>data-theme</code>，只换 token 值，不改布局、间距、字号与结构：
</p>
<CodeBlock code={themeCode} />
<p>
  要在首次渲染前就定好深浅、避免闪烁，把初始化脚本内联到 <code>&lt;head&gt;</code> 里
  （先读本地存储，没有记录时跟随系统偏好；在 Svelte 挂载之前执行，所以不能放进组件里）：
</p>
<CodeBlock code={initCode} />

<h2>约定速览</h2>
<p>写业务代码前，先了解几条贯穿全库的约定（详见各组件文档）：</p>
<ul>
  <li>
    <strong>尺寸与变体</strong>：控件用 <code>size="sm | md | lg"</code> 三档；
    颜色语义不单独拆 <code>tone</code>，直接用规范变体名（如 Button 的
    <code>primary | secondary | ghost | danger</code>）。
  </li>
  <li>
    <strong>回调签名</strong>：回调统一 <code>onXxx</code>（原生事件形参为 Svelte 的事件对象）；
    选择类组件的 <code>onChange</code> 是 <code>(next, prev)</code> 双参数。
  </li>
  <li>
    <strong>受控与非受控</strong>：值类组件同时支持 <code>value</code> / <code>defaultValue</code>
    （Svelte 5 里受控值配合 <code>bind:value</code> 或回调使用）；
    开关类浮层用 <code>open</code> / <code>defaultOpen</code>。
  </li>
  <li>
    <strong>插槽即 snippet</strong>：React 版传 ReactNode 的地方（如 Tooltip 的触发器、Card 的
    title），Svelte 版传 snippet 或字符串双形态；克隆子组件注入 props 的模式改为
    snippet 参数注入（如 Dropdown 的 <code>trigger(open, toggle)</code>）。
  </li>
  <li>
    <strong>类名</strong>：内部使用 <code>ax-</code> 前缀 + BEM，状态类 <code>is-*</code>；
    深度定制样式时以此为锚点，但优先考虑传参而非覆盖。
  </li>
</ul>
