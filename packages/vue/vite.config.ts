/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";
import { fileURLToPath } from "node:url";
import { join, dirname, relative } from "node:path";
import { readdirSync, existsSync, copyFileSync, mkdirSync } from "node:fs";

const root = dirname(fileURLToPath(import.meta.url));

// 按需引入入口（由 scripts/build-entries.mjs 预生成）：
//   components/<Dir>/index  → dist/components/<Dir>/index.js（每组件 JS）
//   components/<Dir>/style  → dist/components/<Dir>/style.js（每组件样式模块，
//                             内部 import base.css / 依赖组件 style / 自身 css，bundler 去重）
const componentDirNames = readdirSync(join(root, "src/components"), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(root, "src/components", d.name, "index.ts")))
  .map((d) => d.name);
const componentEntries = Object.fromEntries(
  componentDirNames.map((name) => [
    `components/${name}/index`,
    join(root, "src/components", name, "index.ts"),
  ]),
);
const styleEntries = Object.fromEntries(
  componentDirNames
    .filter((name) => existsSync(join(root, "src/components", name, "style.ts")))
    .map((name) => [
      `components/${name}/style`,
      join(root, "src/components", name, "style.ts"),
    ]),
);

const inputs: Record<string, string> = {
  index: join(root, "src/index.ts"),
  resolver: join(root, "src/resolver.ts"),
  style: join(root, "src/styles/style.css"),
  "themes/song-aesthetic": join(root, "src/styles/themes/song-aesthetic.css"),
  "themes/minimal": join(root, "src/styles/themes/minimal.css"),
  ...componentEntries,
  ...styleEntries,
};

export default defineConfig({
  // 开发时打开 dev/index.html（playground）；库构建入口由 build.rollupOptions 指定
  root: join(root, "dev"),
  publicDir: false,

  plugins: [
    vue(),
    // 类型声明由插件统一生成（vue-tsc 的 SFC 声明输出不完整，走插件才可靠）
    dts({
      root,
      outDir: join(root, "dist"),
      include: ["src/**/*.ts", "src/**/*.vue"],
      exclude: ["src/**/*.test.ts", "src/**/*.test.tsx", "src/components/**/style.ts"],
      tsconfigPath: join(root, "tsconfig.build.json"),
      cleanVueFileName: true,
    }),
    // 按需样式模块的 css import 保持 external 后，css 原文件必须随包发布：
    // 把 src/styles/base.css 与 components 下所有 css 原样复制进 dist（保持相对路径不变，
    // style.js 里的 "../../styles/base.css" / "./button.css" / "../_floating.css" 才能解析）。
    {
      name: "copy-on-demand-css",
      closeBundle() {
        const copy = (from: string, to: string) => {
          mkdirSync(dirname(to), { recursive: true });
          copyFileSync(from, to);
        };
        copy(join(root, "src/styles/base.css"), join(root, "dist/styles/base.css"));
        const walk = (dir: string) => {
          for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const from = join(dir, entry.name);
            if (entry.isDirectory()) walk(from);
            else if (entry.name.endsWith(".css")) {
              copy(
                from,
                join(root, "dist/components", relative(join(root, "src/components"), from)),
              );
            }
          }
        };
        walk(join(root, "src/components"));
      },
    },
  ],

  build: {
    outDir: join(root, "dist"),
    emptyOutDir: true,
    sourcemap: true,
    // 按入口拆分 CSS：style.css（组件样式）与 themes/*.css（主题）各自成文件
    cssCodeSplit: true,
    // lib 模式 + fileName 函数：保留 input key 的目录结构（components/<Dir>/index.js）。
    // fileName 只能是函数，字符串会把多入口压平到 dist 根部。
    lib: { entry: { ...inputs }, formats: ["es"], fileName: (_format, entryName) => `${entryName}.js` },
    rollupOptions: {
      // vue 外部化；css 外部化：按需样式模块（components/<Dir>/style.js）里的 css import
      // 保留到产物里，由使用方 bundler 在打包时解析（模块图去重，element-plus 同款模式），
      // 因此 css 原文件必须随包发布（见下方 copy-on-demand-css 插件）
      // @weui-skill/core 为运行时依赖（三库共用内核），不折进产物，由使用方安装
      external: ["vue", /\.css$/, "@weui-skill/core"],
      output: {
        assetFileNames: "[name][extname]",
      },
    },
  },

  test: {
    // vite root 是 dev/（playground），测试以包目录为根
    root,
    environment: "jsdom",
    setupFiles: [join(root, "vitest.setup.ts")],
    css: false,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
