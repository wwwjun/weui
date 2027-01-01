#!/usr/bin/env node
/**
 * 构建后自检（薄壳）：package.json 的入口字段（main / module / types）与 exports 映射
 * 必须都能在 dist/ 里找到实际文件。
 *
 * 测试、类型检查与规范校验都不会加载构建产物，入口指向不存在的文件只有使用方
 * 真正 import 时才会暴露，所以在构建的最后一步补上这道检查。
 * 通用检查单一来源在 @weui-skill/scripts shared/export-common.mjs（本库无专属自检段）。
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { collectMissingTargets, readPackageJson, reportMissing } from "../../WeUI-skill/scripts/shared/export-common.mjs";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
reportMissing(collectMissingTargets(pkgDir, readPackageJson(pkgDir)));

console.log("入口自检通过：main / module / types 与 exports 映射均指向 dist/ 内的实际文件");
