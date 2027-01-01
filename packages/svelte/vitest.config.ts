import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte({ hot: false, compilerOptions: { dev: true } })],
  resolve:
    // jsdom 里跑组件测试时按浏览器条件解析 svelte，避免 mount 走到 SSR 实现
    process.env.VITEST ? { conditions: ["browser"] } : undefined,
  test: {
    environment: "jsdom",
    globals: true,
    // vmThreads 让每个 worker 复用同一个 jsdom 环境（仍保持按文件隔离）：
    // 68 个文件从 ~120s（每文件新建 jsdom）降到 ~18s
    pool: "vmThreads",
    setupFiles: ["./vitest.setup.ts"],
    restoreMocks: true,
  },
});
