/**
 * @weui-skill 共享构建内核（零依赖，Node ≥ 18）：
 * 三库（react / vue / svelte）build-entries.mjs 的公共部分——
 * index.ts 导出解析、相对 import 扫描、模块解析、style.css 顺序表。
 *
 * 收口原则：内核只提供「解析与扫描原语」，不决定输出形态；
 * 各库适配层保留自己的生成物布局、排序策略与框架特判。
 * 验收方式：重跑三库 build-entries 后，生成物与重构前快照逐字节一致。
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** 由某脚本文件的 import.meta.url 求其所在包的根目录 */
export function pkgRootOf(metaUrl) {
  return join(dirname(fileURLToPath(metaUrl)), "..");
}

/**
 * 解析相对模块路径到实际源码文件（按候选扩展名探测，默认 TS/TSX）。
 * Svelte 适配层传 ["", ".svelte"]。
 */
export function resolveModule(base, exts = ["", ".tsx", ".ts", ".js", ".jsx"]) {
  for (const ext of exts) {
    const p = base + ext;
    if (existsSync(p)) return p;
  }
  throw new Error(`找不到模块：${base}`);
}

/** 具名子句是否全是 type 说明符（`{ type A, type B }` → 纯类型依赖） */
export function isTypeOnlyClause(clause) {
  const braces = /\{([\s\S]*)\}\s*$/.exec(clause);
  if (!braces) return false;
  return braces[1].split(",").every((raw) => {
    const part = raw.trim();
    return !part || /^type\s/.test(part);
  });
}

/** 单个导出说明符：`default as X` / `Y as X` / `X` → { exported, imported }（imported 为 null 表示 default） */
export function parseExportName(item) {
  const alias = item.match(/^(?:(\w+) as )?(\w+)$/);
  if (!alias) throw new Error(`无法解析导出名: ${item}`);
  const [, imported, exported] = alias;
  return { exported, imported: imported === "default" ? null : (imported ?? exported) };
}

/**
 * 统一解析 index.ts 的 export 语句（覆盖三库现有全部语法形态）：
 *   - 单行 / 多行子句；`export {...}` 与 `export type {...}`；
 *   - React 形态 `export { A, B } from "./components/X/X"`；
 *   - Vue 形态 `export { default as X } from "./components/X/X.vue"`；
 *   - Svelte 形态 `export { default as X } from "./components/X/X.svelte"`。
 * 返回按出现顺序的语句列表：
 *   { typeOnly, module, namesRaw, names: [{ exported, imported }] }
 * 各库适配层自行过滤（react 排除 typeOnly；vue 分组到目录；svelte 取 default as）。
 */
export function parseIndexExports(indexSrc) {
  const RE = /export\s+(type\s+)?\{([\s\S]*?)\}\s*from\s+"\.(\/[^"]+)";/g;
  const out = [];
  for (const m of indexSrc.matchAll(RE)) {
    const typeOnly = Boolean(m[1]);
    const module = m[3].slice(1); // 去掉开头的 "/"
    const namesRaw = m[2];
    const names = namesRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map(parseExportName);
    out.push({ typeOnly, module, namesRaw, names });
  }
  return out;
}

/**
 * 扫描源码里的相对 import / re-export（语句级，跨行也能识别）：
 *   - `import [clause] from "./x"` / `export [clause] from "./x"` → { clause, spec, sideEffect: false }
 *   - `import "./x"`（副作用导入）→ { spec, sideEffect: true }
 * 调用方自行跳过 import type / 纯 type 子句（可用 isTypeOnlyClause）。
 */
export function scanRelativeSpecifiers(code) {
  const out = [];
  for (const m of code.matchAll(/\b(?:import|export)\s+([^;"']*?)\s+from\s+["'](\.[^"']+)["']/g)) {
    const clause = m[1].trim();
    if (/^type\b/.test(clause)) continue; // import type / export type
    if (/[()=]/.test(clause)) continue; // 不是合法的 import/export 子句（防止跨语句误匹配）
    if (isTypeOnlyClause(clause)) continue;
    out.push({ clause, spec: m[2], sideEffect: false });
  }
  for (const m of code.matchAll(/\bimport\s+["'](\.[^"']+)["']/g)) {
    out.push({ spec: m[1], sideEffect: true });
  }
  return out;
}

/** style.css 的 @import 顺序表：Map(css 绝对路径 → 登记序号)（React 按需样式的排序基准） */
export function styleOrderFromStyleCss(styleCssPath) {
  const styleCss = readFileSync(styleCssPath, "utf8");
  const order = new Map();
  let index = 0;
  for (const m of styleCss.matchAll(/@import\s+"([^"]+)"/g)) {
    order.set(resolve(dirname(styleCssPath), m[1]), index++);
  }
  return order;
}
