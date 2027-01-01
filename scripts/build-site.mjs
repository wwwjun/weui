#!/usr/bin/env node
/**
 * 组装 WeUI 生态在线站点到 site/dist/（单一入口，CI 与本地共用）：
 *   - /                     生态总览（site/hub/index.html，页内切换各子站）
 *   - /react/               React 组件库文档（packages/react/docs → vite build）
 *   - /vue/                 Vue 组件库文档（packages/vue/docs → vite build）
 *   - /svelte/              Svelte 组件库文档（packages/svelte/docs → vite build）
 *   - /core/                核心层站点（packages/core/site 静态页）
 *   - /styles/              样式单一来源站点（packages/styles/site → build-site.mjs）
 *   - /minimal/ · /song-aesthetic/   两套风格包预览（packages/skill/styles/<style>/preview）
 *
 * 用法：
 *   node scripts/build-site.mjs                 # 全量构建（默认站点根路径 /weui/）
 *   SITE_BASE=/ node scripts/build-site.mjs     # 本地预览（站点根路径 /）
 *   node scripts/build-site.mjs --skip-build    # 跳过子站构建，仅重新组装
 *
 * 产物目录 site/dist/ 已在 .gitignore 中忽略；GitHub Pages 工作流上传该目录。
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const dist = join(root, "site", "dist");
const BASE = (process.env.SITE_BASE || "/weui/").replace(/\/?$/, "/");
const skipBuild = process.argv.includes("--skip-build");
const LIBS = ["react", "vue", "svelte"];
const STYLES = ["minimal", "song-aesthetic"];

function run(args, env = {}) {
  const result = spawnSync(process.platform === "win32" ? "npm.cmd" : "npm", args, {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) {
    console.error(`\n[build-site] 命令失败：npm ${args.join(" ")}`);
    process.exit(result.status ?? 1);
  }
}

function buildChildren() {
  console.log("[build-site] 1/4 构建核心层（三库与文档站的共享依赖）");
  run(["run", "build", "-w", "@weui-skill/core"]);

  console.log("[build-site] 2/4 构建组件库文档站（React / Vue / Svelte）");
  for (const lib of LIBS) {
    run(["run", "themes", "-w", `@weui-skill/${lib}`]);
    if (lib !== "react") run(["run", "entries", "-w", `@weui-skill/${lib}`]);
    run(["run", "docs:build", "-w", `@weui-skill/${lib}`], { DOCS_BASE: `${BASE}${lib}/` });
  }

  console.log("[build-site] 3/4 构建样式包站点");
  run(["run", "site", "-w", "@weui-skill/styles"]);
}

function removeMaps(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) removeMaps(full);
    else if (entry.name.endsWith(".map")) rmSync(full);
  }
}

function copy(from, to) {
  if (!existsSync(from)) {
    console.error(`[build-site] 缺少站点产物：${relative(root, from)}`);
    process.exit(1);
  }
  cpSync(from, to, { recursive: true });
}

function assemble() {
  console.log(`[build-site] 4/4 组装站点到 site/dist/（base=${BASE}）`);
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });

  copy(join(root, "site", "hub", "index.html"), join(dist, "index.html"));
  for (const lib of LIBS) copy(join(root, "packages", lib, "docs", "dist"), join(dist, lib));
  copy(join(root, "packages", "core", "site"), join(dist, "core"));
  copy(join(root, "packages", "styles", "site"), join(dist, "styles"));
  for (const style of STYLES) {
    copy(join(root, "packages", "skill", "styles", style, "preview"), join(dist, style));
  }
  removeMaps(dist);

  const entries = readdirSync(dist, { withFileTypes: true })
    .map((d) => (d.isDirectory() ? `${d.name}/` : d.name))
    .sort();
  console.log(`站点已生成：site/dist/（${entries.join(" ")}）`);
}

if (!skipBuild) buildChildren();
assemble();
