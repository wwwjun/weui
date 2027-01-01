import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // 文档站：独立入口，直接引用 ../src 的组件源码做实时演示
  root,
  publicDir: false,

  // GitHub Pages 等子路径部署：构建时用 DOCS_BASE=/WeUI-svelte/ 指定
  base: process.env.DOCS_BASE || "/",

  plugins: [svelte({ compilerOptions: { runes: true } })],

  build: {
    outDir: join(root, "dist"),
    emptyOutDir: true,
    sourcemap: true,
  },
});
