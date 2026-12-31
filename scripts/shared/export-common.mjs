/**
 * check-exports 公共内核（零依赖）。
 *
 * 三库 scripts/check-exports.mjs 的通用段单一来源：入口字段（main / module / types）
 * 与 exports 映射必须都能在包内找到实际文件。各库专属自检（React 按需 dist 三件套 +
 * 样式闭包、Svelte 按需 entries + @import 闭包）留在各库文件里，往 missing 追加后
 * 调 reportMissing 统一报错出口。
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** 读取并解析包根的 package.json */
export function readPackageJson(pkgDir) {
  return JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
}

/** 把 exports 的值展开成目标路径列表（条件对象可能嵌套，逐层展开） */
export function targetsOf(value) {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(targetsOf);
  return [];
}

/** 目标路径是否可用：普通目标要求文件存在；带 * 的目标要求其所在目录存在且非空 */
export function resolves(pkgDir, target) {
  const star = target.indexOf("*");
  if (star === -1) return existsSync(join(pkgDir, target));
  const dir = join(pkgDir, target.slice(0, star));
  return existsSync(dir) && readdirSync(dir).length > 0;
}

/**
 * 通用入口自检：main / module / types 与 exports 映射逐项核对。
 * 返回缺失清单（不直接退出，便于调用方追加本库专属检查项）。
 * 以 ./ 开头的才是包内路径；指向其他包的再导出不在此检查。
 */
export function collectMissingTargets(pkgDir, pkg) {
  const missing = [];
  for (const field of ["main", "module", "types"]) {
    const target = pkg[field];
    if (typeof target === "string" && !resolves(pkgDir, target)) missing.push(`${field} → ${target}`);
  }
  for (const [key, value] of Object.entries(pkg.exports ?? {})) {
    for (const target of targetsOf(value)) {
      if (!target.startsWith("./")) continue;
      if (!resolves(pkgDir, target)) missing.push(`exports["${key}"] → ${target}`);
    }
  }
  return missing;
}

/** 统一报错出口：missing 非空则逐项打印并退出码 1 */
export function reportMissing(missing) {
  if (missing.length) {
    console.error(`入口指向了不存在的文件（共 ${missing.length} 处）：`);
    for (const item of missing) console.error(`  - ${item}`);
    process.exit(1);
  }
}
