<script setup lang="ts">
/** 快速上手（Vue 版安装与约定） */
import CodeBlock from "../blocks/CodeBlock.vue";

const installCode = `npm install\nnpm run build   # 产出 dist/（组件 + 样式 + 主题）`;

const usageCode = `<script setup lang="ts">
import { Button } from "@weui-skill/vue";
import "@weui-skill/vue/style.css";
import "@weui-skill/vue/themes/song-aesthetic.css";
<\/script>

<template>
  <Button variant="primary" size="md">保存</Button>
</template>`;

const themeCode = `import { applyTheme } from "@weui-skill/vue";

applyTheme("dark");   // 切到深色，并写入 localStorage
applyTheme("light");`;

const initCode = `// index.html 的 <head> 里（在 Vue 挂载前执行）
import { themeInitScript } from "@weui-skill/vue";

document.head.insertAdjacentHTML("beforeend",
  \`<script>\${themeInitScript()}<\/script>\`);`;
</script>

<template>
  <h1>快速上手</h1>
  <p class="doc-lead">
    包名 <code>@weui-skill/vue</code>（尚未发布到 npm，可在仓库内开发与构建）。
    组件不自带样式，需要引入<strong>组件样式</strong>和一份<strong>主题文件</strong>。
  </p>

  <h2>安装</h2>
  <p>组件库以 npm workspaces 组织在仓库内。在仓库根目录：</p>
  <CodeBlock :code="installCode" />

  <h2>引入样式与主题</h2>
  <p>
    使用方引入两份 CSS：<code>@weui-skill/vue/style.css</code>（组件样式）与
    <code>@weui-skill/vue/themes/song-aesthetic.css</code>（宋代美学主题，由 token 源生成，不手改）：
  </p>
  <CodeBlock :code="usageCode" />

  <h2>深浅模式切换</h2>
  <p>
    深浅切换只需在 <code>&lt;html&gt;</code> 上改 <code>data-theme</code>，只换 token 值，不改布局、间距、字号与结构：
  </p>
  <CodeBlock :code="themeCode" />
  <p>
    要在首次渲染前就定好深浅、避免闪烁，把初始化脚本内联到 <code>&lt;head&gt;</code> 里
    （先读本地存储，没有记录时跟随系统偏好；在 Vue 挂载之前执行，所以不能放进组件里）：
  </p>
  <CodeBlock :code="initCode" />

  <h2>约定速览</h2>
  <p>写业务代码前，先了解几条贯穿全库的约定（详见各组件文档）：</p>
  <ul>
    <li>
      <strong>尺寸与变体</strong>：控件用 <code>size="sm | md | lg"</code> 三档；
      颜色语义不单独拆 <code>tone</code>，直接用规范变体名（如 Button 的
      <code>primary | secondary | ghost | danger</code>）。
    </li>
    <li>
      <strong>事件与 v-model</strong>：值类组件用 <code>v-model</code>（或 <code>v-model:value</code> 等命名模型）；
      选择类组件的 <code>change</code> 事件是 <code>(next, prev)</code> 双参数；
      浮层开关用 <code>v-model:open</code>。
    </li>
    <li>
      <strong>受控与非受控</strong>：不绑 v-model 即非受控，用 <code>defaultValue</code> 定初值；
      绑了 v-model 即受控，由父级持有状态。
    </li>
    <li>
      <strong>插槽</strong>：React 版传 ReactNode 的位置（如 Alert 的 title、Banner 的 action）
      在 Vue 版是同名插槽；默认内容走默认插槽。
    </li>
    <li>
      <strong>类名</strong>：内部使用 <code>ax-</code> 前缀 + BEM，状态类 <code>is-*</code>；
      深度定制样式时以此为锚点，但优先考虑传参而非覆盖。
    </li>
  </ul>
</template>
