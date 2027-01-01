import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

// playground 开发预览：dev/index.html + dev/main.ts 渲染全部导出组件。
// 库构建走 svelte-package（npm run build），不经此配置。
export default defineConfig({
  plugins: [svelte()],
});
