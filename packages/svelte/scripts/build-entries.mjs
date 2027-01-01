#!/usr/bin/env node
/**
 * 按需引入入口生成（Svelte 适配层，组件子路径 + 每组件聚合样式）：
 *
 *  1) 解析 src/index.ts 的 default 导出 → 每个导出组件一条子路径导出
 *     `@weui-skill/svelte/<Name>`（package.json exports 的 types + svelte + default 三个条件）。
 *  2) 沿组件的相对 import 递归收集依赖组件的 CSS（含 base.css 与自身），
 *     生成 `src/styles/entries/<Name>.css`（生成物，不手改，已 gitignore）。
 *     对应导出 `@weui-skill/svelte/styles/<Name>.css`（package.json 里 `./styles/*.css` 通配）。
 *  3) 把上述 entries 同步写回 package.json 的 exports（包内以相对路径直接引用，勿手改 exports 中生成段），
 *     并一并登记 Vite 自动按需插件入口 `./vite`（src/vite.ts → dist/src/vite.js）。
 *
 * 样式依赖关系从 Svelte 组件源码的 import 推导：组件 A 渲染 B → 按需引 A 的样式时自动带上 B 的样式。
 * 依赖顺序为「先依赖后自身」，与全量风格一致，自身样式可覆盖依赖。
 *
 * index.ts 解析与相对 import 扫描原语单一来源在 WeUI-skill/scripts/shared/entry-common.mjs；
 * 本文件只保留 Svelte 的输出形态（entries/*.css + exports 通配 + vite 插件）。
 *
 * 用法：node scripts/build-entries.mjs
 * 也可作为模块：import { buildEntries, readComponentExports } from "./scripts/build-entries.mjs"
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseIndexExports, scanRelativeSpecifiers } from "../../WeUI-skill/scripts/shared/entry-common.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const PKG_ROOT = join(here, "..");
const SRC = join(PKG_ROOT, "src");
const ENTRIES_DIR = join(SRC, "styles", "entries");
/** dist 内按需样式目录（配 package.json 的 "./styles/*.css" 通配） */
export const ENTRIES_DIST_DIR = "./dist/src/styles/entries";

const toPosix = (p) => p.split("\\").join("/");
const relToRoot = (abs) => toPosix(relative(PKG_ROOT, abs));

/** 解析 src/index.ts 的 default 导出 → [{ name, file }]（file 为相对包根的 posix 路径，如 src/components/Button/Button.svelte） */
export function readComponentExports() {
  const index = readFileSync(join(SRC, "index.ts"), "utf8");
  const out = [];
  for (const e of parseIndexExports(index)) {
    if (e.typeOnly || e.names.length !== 1) continue;
    const { exported, imported } = e.names[0];
    if (imported !== null || !/^[A-Za-z]\w*$/.test(exported)) continue;
    out.push({ name: exported, file: `src/${e.module}` });
  }
  return out;
}

/** 一个 svelte 文件的相对 import 中实际存在的 .svelte 依赖（忽略 import type / 副作用导入） */
function svelteDepsOf(file) {
  const abs = join(PKG_ROOT, file);
  const src = readFileSync(abs, "utf8");
  const deps = [];
  for (const { spec, sideEffect } of scanRelativeSpecifiers(src)) {
    if (sideEffect) continue;
    const base = join(dirname(abs), spec);
    const cand = base.endsWith(".svelte") ? base : `${base}.svelte`;
    if (existsSync(cand)) {
      const rel = relToRoot(cand);
      if (!deps.includes(rel)) deps.push(rel);
    }
  }
  return deps;
}

/**
 * svelte 文件对应的样式文件（相对包根）：
 *  - 组件目录：该目录下全部 CSS（同目录多组件共享一份样式，如 Check/ check.css、Typography/ typography.css；DatePicker/ 有两份）
 *  - components 根（Floating / Portal）：Floating.svelte ↔ _floating.css，无对应文件则无样式
 */
function cssFilesOfSvelte(file) {
  const dir = dirname(file);
  const absDir = join(PKG_ROOT, dir);
  if (dir === "src/components") {
    const base = file.slice(file.lastIndexOf("/") + 1).replace(/\.svelte$/, "").toLowerCase();
    const css = join(absDir, `_${base}.css`);
    return existsSync(css) ? [relToRoot(css)] : [];
  }
  return readdirSync(absDir)
    .filter((f) => f.endsWith(".css"))
    .sort()
    .map((f) => `${dir}/${f}`);
}

/** 组件依赖闭包的样式集合（先依赖后自身，去重） */
function collectCssForComponent(file) {
  const seen = new Set();
  const css = [];
  const visit = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    for (const dep of svelteDepsOf(f)) visit(dep);
    for (const c of cssFilesOfSvelte(f)) {
      if (!css.includes(c)) css.push(c);
    }
  };
  visit(file);
  return css;
}

/** 生成全部组件的按需条目描述：{ name, file, svelte, types, css, cssFile, cssContent } */
export function buildEntries() {
  return readComponentExports().map(({ name, file }) => {
    const css = collectCssForComponent(file);
    const importsFromEntriesDir = (rootRel) =>
      toPosix(relative(ENTRIES_DIR, join(PKG_ROOT, rootRel)));
    const cssContent = [
      `/* 由 scripts/build-entries.mjs 生成，请勿手改。${name} 的按需样式入口：base + 依赖组件 + 自身 */`,
      `@import "${importsFromEntriesDir("src/styles/base.css")}";`,
      ...css.map((c) => `@import "${importsFromEntriesDir(c)}";`),
      "",
    ].join("\n");
    const inDist = file.slice("src/".length);
    return {
      name,
      file,
      svelte: `./dist/src/${inDist}`,
      types: `./dist/types/${inDist.replace(/\.svelte$/, ".d.svelte.ts")}`,
      css,
      cssFile: `${name}.css`,
      cssContent,
    };
  });
}

/** 依据条目构建 package.json 的 exports 表（保留主入口与既有静态项的原值） */
export function buildExportsMap(entries, prevExports = {}) {
  const map = {};
  map["."] = prevExports["."] ?? {
    types: "./dist/types/index.d.ts",
    svelte: "./dist/src/index.js",
    import: "./dist/src/index.js",
  };
  map["./style.css"] = prevExports["./style.css"] ?? "./dist/src/style.css";
  map["./themes/*"] = prevExports["./themes/*"] ?? "./dist/src/styles/themes/*";
  map["./styles/*.css"] = `${ENTRIES_DIST_DIR}/*.css`;
  // Vite 插件：按需引入时自动补组件样式（src/vite.ts → dist/src/vite.js）
  map["./vite"] = { types: "./dist/types/vite.d.ts", import: "./dist/src/vite.js" };
  for (const e of entries) {
    map[`./${e.name}`] = { types: e.types, svelte: e.svelte, default: e.svelte };
  }
  map["./package.json"] = "./package.json";
  return map;
}

function main() {
  const entries = buildEntries();

  // 先清空再写，避免组件改名后残留旧条目
  rmSync(ENTRIES_DIR, { recursive: true, force: true });
  mkdirSync(ENTRIES_DIR, { recursive: true });
  for (const e of entries) writeFileSync(join(ENTRIES_DIR, e.cssFile), e.cssContent);

  const pkgPath = join(PKG_ROOT, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  pkg.exports = buildExportsMap(entries, pkg.exports);
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  console.log(
    `已生成 ${entries.length} 个按需入口：组件子路径 ./<Name> + 样式 src/styles/entries/<Name>.css（package.json exports 已同步）`,
  );
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) main();
