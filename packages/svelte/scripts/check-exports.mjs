#!/usr/bin/env node
/**
 * 构建后自检（薄壳）：package.json 的入口字段（main / module / types）与 exports 映射
 * 必须都能在 dist/ 里找到实际文件。
 *
 * 测试、类型检查与规范校验都不会加载构建产物，入口指向不存在的文件只有使用方
 * 真正 import 时才会暴露，所以在构建的最后一步补上这道检查。
 *
 * 通用段（main/module/types + exports 逐项 resolves）单一来源在
 * @weui-skill/scripts shared/export-common.mjs；本库专属自检：
 *   1) 按需引入条目：index.ts 的 default 导出 ↔ package.json 的 ./<Name> 子路径
 *      ↔ dist 产物文件（svelte / types 目标存在，exports 无残留子路径）；
 *   2) 按需样式产物 entries/<Name>.css 存在，且其中 @import 全部解析到 dist 内真实文件
 *      （漏生成依赖样式会在这里暴露）。
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildEntries, readComponentExports } from "./build-entries.mjs";
import {
  collectMissingTargets,
  readPackageJson,
  reportMissing,
} from "../../WeUI-skill/scripts/shared/export-common.mjs";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = readPackageJson(pkgDir);

const missing = [];

// ---- 专属 1+2：按需条目与样式闭包 ----
const entries = buildEntries();
const compNames = readComponentExports().map((c) => c.name);
const exportKeys = new Set(Object.keys(pkg.exports ?? {}));
const subpathIssues = [];
for (const name of compNames) {
  if (!exportKeys.has(`./${name}`)) subpathIssues.push(`src/index.ts 导出了 ${name}，但 exports 缺 "./${name}"（请运行 npm run entries）`);
  else {
    const e = entries.find((item) => item.name === name);
    for (const [label, target] of [
      ["svelte", e.svelte],
      ["types", e.types],
    ]) {
      if (!existsSync(join(pkgDir, target))) subpathIssues.push(`./${name} 的 ${label} 目标不存在：${target}`);
    }
  }
}
for (const key of exportKeys) {
  if (/^\.\/[A-Z][A-Za-z0-9]*$/.test(key) && !compNames.includes(key.slice(2)))
    subpathIssues.push(`exports 含残留组件子路径 ${key}（src/index.ts 已无该导出，请运行 npm run entries）`);
}
for (const e of entries) {
  const cssTarget = join(pkgDir, "dist", "src", "styles", "entries", e.cssFile);
  if (!existsSync(cssTarget)) {
    subpathIssues.push(`按需样式产物不存在：${e.cssFile}（请先运行 npm run entries 再打包）`);
    continue;
  }
  // 条目里的 @import 必须全部解析到 dist 内真实文件（漏生成依赖样式会在这里暴露）
  for (const m of readFileSync(cssTarget, "utf8").matchAll(/@import\s+["']([^"']+)["']/g)) {
    if (!existsSync(resolve(dirname(cssTarget), m[1])))
      subpathIssues.push(`按需样式 ${e.cssFile} 的 @import 目标不存在：${m[1]}`);
  }
}
missing.push(...subpathIssues);

missing.push(...collectMissingTargets(pkgDir, pkg));

reportMissing(missing);

console.log(
  `入口自检通过：main / module / types、exports 映射与 ${entries.length} 个按需组件入口（./<Name> + styles/<Name>.css）均指向 dist/ 内的实际文件`,
);
