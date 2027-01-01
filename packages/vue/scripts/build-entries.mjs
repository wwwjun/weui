#!/usr/bin/env node
/**
 * 生成按需引入入口（Vue 适配层，prebuild 运行，也可 `npm run entries` 单独执行）。
 *
 * 单一事实来源是 src/index.ts：脚本解析它的 export 行，生成三样东西——
 *  1) src/components/<Dir>/index.ts   该目录的全部公开导出（值 + 类型），作为按需 JS 入口
 *  2) src/components/<Dir>/style.ts   按需样式模块：import base.css + 直接依赖组件的 style 模块 + 自身 css。
 *     走 JS 模块图而不是扁平 @import 聚合：多个组件同时按需引入时，bundler 在模块层面
 *     天然去重（base.css / 共享依赖只打一份），与 element-plus 的 style/index 模式同构。
 *  3) package.json exports 的 ./components/* 子路径与 ./resolver 映射
 *
 * 深路径用法：
 *   import { Button } from "@weui-skill/vue/components/Button";
 *   import "@weui-skill/vue/components/Button/style";   // 样式模块，bundler 去重
 * 依赖闭包由模块图自动传递（style.ts 只 import 直接依赖，依赖的依赖由其自身 style.ts 负责）；
 * 使用 useFloating 的目录自行附带 _floating.css。
 *
 * index.ts 解析与导出名解析原语单一来源在 WeUI-skill/scripts/shared/entry-common.mjs；
 * 本文件只保留 Vue 的输出形态（src 内生成物 + style.ts 模块图 + resolver）。
 * 生成文件带勿改标记，src/index.ts 变化后重新运行本脚本即可同步。
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseIndexExports, parseExportName } from "../../WeUI-skill/scripts/shared/entry-common.mjs";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(PKG_ROOT, "src");
const COMPONENTS = join(SRC, "components");

// ---------- 解析 src/index.ts（统一解析器 → 按组件目录分组） ----------

const indexSrc = readFileSync(join(SRC, "index.ts"), "utf8");

/** dir → { lines: 原始导出行（路径已改写为目录内相对）, order: 首次出现序号 } */
const dirs = new Map();
let order = 0;
for (const e of parseIndexExports(indexSrc)) {
  const m = /^components\/(\w+)\/([^"]+)$/.exec(e.module);
  if (!m) continue;
  const [, dir, file] = m;
  if (!dirs.has(dir)) dirs.set(dir, { lines: [], order: order++ });
  dirs.get(dir).lines.push(`export ${e.typeOnly ? "type " : ""}{ ${e.namesRaw.trim()} } from "./${file}";`);
}

// ---------- 解析 resolver 映射（导出名 → 目录 + 被导入的绑定名） ----------

const resolverMap2 = {};
const seen2 = new Set();
for (const [dir, dirInfo] of [...dirs.entries()].sort((a, b) => a[1].order - b[1].order)) {
  for (const line of dirInfo.lines) {
    if (line.startsWith("export type")) continue;
    const m = line.match(/export \{([\s\S]*?)\} from/);
    for (const raw of m[1].split(",")) {
      const item = raw.trim();
      if (!item) continue;
      const { exported, imported } = parseExportName(item);
      if (seen2.has(exported)) throw new Error(`resolver 导出名冲突: ${exported}`);
      seen2.add(exported);
      resolverMap2[exported] = { dir, importedName: imported };
    }
  }
}

// ---------- 目录依赖闭包 → 样式 ----------

const existingDirs = readdirSync(COMPONENTS, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

/** 目录内源码引用的其他组件目录（from "../<Dir>/..."） */
function depDirsOf(dir) {
  const deps = new Set();
  for (const f of readdirSync(join(COMPONENTS, dir))) {
    if (!/\.(vue|ts)$/.test(f) || f.endsWith(".test.ts")) continue;
    const src = readFileSync(join(COMPONENTS, dir, f), "utf8");
    for (const m of src.matchAll(/from "\.\.\/(\w+)[/"]/g)) deps.add(m[1]);
  }
  return [...deps].filter((d) => existingDirs.includes(d) && d !== dir);
}

/** 目录（或其依赖）是否使用浮动定位 */
function usesFloating(dir) {
  for (const f of readdirSync(join(COMPONENTS, dir))) {
    if (!/\.(vue|ts)$/.test(f) || f.endsWith(".test.ts")) continue;
    const src = readFileSync(join(COMPONENTS, dir, f), "utf8");
    if (src.includes("useFloating") || src.includes('from "../_floating"')) return true;
  }
  return false;
}

/** 自身 css（不含 _ 开头的共享文件） */
function ownCssFiles(dir) {
  return readdirSync(join(COMPONENTS, dir))
    .filter((f) => f.endsWith(".css") && !f.startsWith("_"))
    .sort();
}

/** 传递依赖闭包（不含自身），按字典序稳定输出 */
function styleClosure(dir) {
  const seen = new Set();
  const stack = [...depDirsOf(dir)];
  while (stack.length) {
    const cur = stack.pop();
    if (seen.has(cur) || cur === dir) continue;
    seen.add(cur);
    stack.push(...depDirsOf(cur));
  }
  return [...seen].sort();
}

/** 按需样式模块：base + 浮动（自身或闭包内使用）+ 依赖闭包内所有组件的 css + 自身 css。
 *  注意：这里必须直接 import css 文件、不能 import 其他组件的 style 模块——
 *  rolldown 在 lib 多入口构建时会丢弃"指向纯外部 css 入口模块"的跨入口 import
 *  （2026-12-31 修复：Popconfirm/Input/Modal 等 29 个组件的依赖样式此前被静默丢弃）。
 *  直接 import css 文件后，使用方 bundler 仍按模块图自然去重（同一 css 文件只打一份）。 */
function genStyleTs(dir) {
  const own = ownCssFiles(dir);
  if (own.length === 0) return null;
  const closure = styleClosure(dir);
  const floating = usesFloating(dir) || closure.some((d) => usesFloating(d));
  const lines = [
    `/* 按需样式模块：${dir}（生成文件，勿手改 —— 由 scripts/build-entries.mjs 依据 src/index.ts 与源码依赖重新生成） */`,
    `import "../../styles/base.css";`,
  ];
  if (floating) lines.push(`import "../_floating.css";`);
  for (const dep of closure) {
    for (const f of ownCssFiles(dep)) lines.push(`import "../${dep}/${f}";`);
  }
  for (const f of own) lines.push(`import "./${f}";`);
  return lines.join("\n") + "\n";
}

// ---------- 写文件 ----------

let wrote = 0;
const expectedIndex = new Set(dirs.keys());
for (const [dir, { lines }] of dirs) {
  if (!existingDirs.includes(dir)) throw new Error(`src/index.ts 引用了不存在的目录: components/${dir}`);
  const header =
    `/* 按需入口：${dir}（生成文件，勿手改 —— 由 scripts/build-entries.mjs 依据 src/index.ts 重新生成） */\n\n`;
  writeFileSync(join(COMPONENTS, dir, "index.ts"), header + lines.join("\n") + "\n");
  wrote++;
}

mkdirSync(join(SRC, "styles"), { recursive: true });
let styleWrote = 0;
const expectedStyle = new Set();
for (const dir of dirs.keys()) {
  const styleTs = genStyleTs(dir);
  if (styleTs) {
    writeFileSync(join(COMPONENTS, dir, "style.ts"), styleTs);
    expectedStyle.add(dir);
    styleWrote++;
  }
}

// 清理过期生成物：组件删除 / 目录不再有自身 css 后残留的 index.ts、style.ts（只删带生成标记的）
const GENERATED_MARK = "生成文件，勿手改";
for (const dir of existingDirs) {
  for (const [file, keep] of [
    ["index.ts", expectedIndex.has(dir)],
    ["style.ts", expectedStyle.has(dir)],
  ]) {
    const abs = join(COMPONENTS, dir, file);
    if (!keep && existsSync(abs) && readFileSync(abs, "utf8").includes(GENERATED_MARK)) rmSync(abs);
  }
}

// 清理旧方案的扁平聚合目录（on-demand css 已被 style.ts 模块图取代）
rmSync(join(SRC, "styles", "on-demand"), { recursive: true, force: true });

// ---------- resolver 映射 ----------

const mapLines = [
  "// 生成文件，勿手改 —— 由 scripts/build-entries.mjs 依据 src/index.ts 重新生成。",
  "// 组件导出名 → { dir: 按需入口目录, importedName: 被导入的绑定名（null 表示 default 导出） }",
  "",
  "export interface ResolverEntry {",
  "  dir: string;",
  "  importedName: string | null;",
  "}",
  "",
  "export const RESOLVER_MAP: Record<string, ResolverEntry> = {",
  ...Object.entries(resolverMap2).map(
    ([name, e]) => `  "${name}": { dir: "${e.dir}", importedName: ${e.importedName ? `"${e.importedName}"` : "null"} },`,
  ),
  "};",
  "",
];
writeFileSync(join(SRC, "resolver-map.ts"), mapLines.join("\n"));

// ---------- package.json exports ----------

const pkgPath = join(PKG_ROOT, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
for (const key of Object.keys(pkg.exports)) {
  if (key.startsWith("./components/") || key === "./resolver") delete pkg.exports[key];
}
const componentExports = {};
for (const dir of dirs.keys()) {
  componentExports[`./components/${dir}`] = {
    types: `./dist/components/${dir}/index.d.ts`,
    import: `./dist/components/${dir}/index.js`,
  };
  if (expectedStyle.has(dir)) {
    componentExports[`./components/${dir}/style`] = `./dist/components/${dir}/style.js`;
  }
}
componentExports["./resolver"] = {
  types: "./dist/resolver.d.ts",
  import: "./dist/resolver.js",
};
pkg.exports = { ...pkg.exports, ...componentExports };
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

console.log(
  `build-entries: 生成 ${wrote} 个组件入口、${styleWrote} 个按需样式模块、resolver 映射 ${Object.keys(resolverMap2).length} 项、exports 子路径 ${Object.keys(componentExports).length} 条`,
);
