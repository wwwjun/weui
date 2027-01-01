#!/usr/bin/env node
/**
 * 三库一致性校验（monorepo 根目录脚本，针对 packages/{react,vue,svelte} 的同源资产）。
 *
 * 背景：三库同处一个 monorepo，样式 / 主题 / 共享内核必须保持同源。
 * 本脚本把「必须一致」的东西变成可自动检查的断言：
 *   a) 组件目录集合一致（三个库组件清单相同）；
 *   b) 样式单一来源：src/components 下全部 CSS（含 _floating.css）、base.css、recipes、tokens、
 *      生成的主题文件与 style.css 的 @import 段均与 WeUI-styles（@weui-skill/styles）逐字节一致，
 *      库内不存在规范包未登记的样式文件；
 *   c) 共享内核唯一：src/{utils,types,theme}.ts 与 components/{_date,_overlay}.ts 均为
 *      re-export @weui-skill/core 的薄壳，且三库源码（不含测试）不再定义任何核心函数名
 *      （含 P1 迁入 core 的 roving / table / tree / pagination / time-picker / input-number / field 逻辑）；
 *   d) 三库 package.json 都声明 @weui-skill/core 与 @weui-skill/styles 依赖且版本说明符一致；
 *   e) 导出组件集合：React 导出的组件在 Vue / Svelte 中同样导出（框架专属辅助导出不计）。
 *
 * 用法（Node ≥ 18，零依赖）：
 *   node scripts/check-consistency.mjs
 *   WEUI_WORKSPACE=/path/to/weui node scripts/check-consistency.mjs
 * 退出码：0 全部通过；1 存在错误。
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { styleFreshness } from "../packages/styles/scripts/sync-styles.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const workspace = process.env.WEUI_WORKSPACE || resolve(here, "..");
const libs = ["packages/react", "packages/vue", "packages/svelte"];

const errors = [];
const warnings = [];
let passed = 0;
const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
const ok = () => passed++;

const abs = (lib, rel) => join(workspace, lib, rel);
const read = (lib, rel) => readFileSync(abs(lib, rel), "utf8");

function walk(dir, filter) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, filter));
    else if (filter(entry.name)) out.push(full);
  }
  return out;
}

// ---------- 0. 工作区结构 ----------
for (const lib of libs) {
  if (!existsSync(join(workspace, lib, "src/components"))) {
    console.error(`找不到组件库：${join(workspace, lib)}（请确认脚本与三个库位于同一工作区）`);
    process.exit(1);
  }
}
ok();

// ---------- a) 组件目录集合 ----------
{
  const sets = Object.fromEntries(
    libs.map((lib) => [
      lib,
      readdirSync(join(workspace, lib, "src/components"), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort(),
    ]),
  );
  const base = sets[libs[0]];
  let consistent = true;
  for (const lib of libs.slice(1)) {
    const cur = sets[lib];
    const missing = base.filter((n) => !cur.includes(n));
    const extra = cur.filter((n) => !base.includes(n));
    if (missing.length || extra.length) {
      consistent = false;
      if (missing.length) fail(`组件目录集合：${lib} 缺少 ${missing.join(", ")}`);
      if (extra.length) fail(`组件目录集合：${lib} 多出 ${extra.join(", ")}`);
    }
  }
  if (consistent) ok();
}

// ---------- b) 样式资产与 @weui-skill/styles 单一来源一致 ----------
// 组件 CSS、base.css、recipes、tokens、生成主题、style.css 的 @import 段：
// 单一事实来源在 WeUI-styles（@weui-skill/styles），库内文件全部是其 sync-styles.mjs 的生成物。
{
  let consistent = true;
  for (const lib of libs) {
    if (!existsSync(join(workspace, lib))) {
      fail(`找不到库目录：${lib}`);
      consistent = false;
      continue;
    }
    const { stale, extra } = styleFreshness(join(workspace, lib));
    for (const m of stale) {
      fail(`样式单一来源：${lib} ${m}`);
      consistent = false;
    }
    for (const m of extra) {
      fail(`样式单一来源：${lib} 存在规范包未登记的组件 CSS ${m}（先登记到 @weui-skill/styles 再同步）`);
      consistent = false;
    }
  }
  if (consistent) ok();
}

// ---------- c) 共享内核唯一 ----------
const SHIMS = ["src/utils.ts", "src/types.ts", "src/theme.ts", "src/components/_date.ts", "src/components/_overlay.ts"];
{
  let consistent = true;
  for (const lib of libs) {
    for (const rel of SHIMS) {
      if (!existsSync(abs(lib, rel))) {
        fail(`共享薄壳缺失：${lib}/${rel}`);
        consistent = false;
        continue;
      }
      const content = read(lib, rel);
      if (!content.includes('"@weui-skill/core"')) {
        fail(`${lib}/${rel} 未 re-export @weui-skill/core（实现可能又被复制回库内）`);
        consistent = false;
      }
    }
  }
  if (consistent) ok();
}

const CORE_NAMES = [
  "cx",
  "applyTheme",
  "getTheme",
  "themeInitScript",
  "parseDate",
  "formatDate",
  "addDays",
  "addMonths",
  "isSameDay",
  "isWeekend",
  "monthGrid",
  "computeOverlayPosition",
  "focusableIn",
  "trapFocus",
  "lockScroll",
  "openModalLayer",
  // P1：纯逻辑（表格 / 树 / 分页 / 时间选择 / 数字输入 / 表单 a11y）
  "flattenRows",
  "loadSettings",
  "saveSettings",
  "orderedColumns",
  "sortRows",
  "nextSortState",
  "collectRowLeaves",
  "subtreeLeafKeys",
  "toggleKeys",
  "toggleKey",
  "virtualWindow",
  "computeCheckStates",
  "collectLeavesOf",
  "flattenVisibleTree",
  "expandCheckedKeys",
  "toggleTreeNodeCheck",
  "buildPages",
  "pageCount",
  "clampPage",
  "pageRange",
  "ellipsisInfo",
  "normalizeTime",
  "buildTimeColumns",
  "timeParts",
  "clampNumber",
  "numberBounds",
  "resolveFieldA11y",
];
{
  let consistent = true;
  const codeFile = (f) => /\.(ts|tsx|vue|svelte)$/.test(f) && !/\.test\./.test(f) && !/harness/.test(f);
  for (const lib of libs) {
    const files = walk(join(workspace, lib, "src"), codeFile);
    for (const file of files) {
      const rel = relative(join(workspace, lib), file);
      if (SHIMS.includes(rel)) continue;
      const content = readFileSync(file, "utf8");
      for (const name of CORE_NAMES) {
        const re = new RegExp(`(?:^|[^\\w$])(?:export\\s+)?(?:function|const|let|var)\\s+${name}\\b`);
        if (re.test(content)) {
          fail(`核心函数被重新定义：${lib}/${rel} 内出现 ${name}（应使用 @weui-skill/core）`);
          consistent = false;
        }
      }
    }
  }
  if (consistent) ok();
}

// ---------- d) 共享包依赖声明（core + styles）----------
{
  const specs = {};
  let consistent = true;
  for (const lib of libs) {
    const pkg = JSON.parse(read(lib, "package.json"));
    for (const name of ["@weui-skill/core", "@weui-skill/styles"]) {
      const spec = pkg.dependencies?.[name];
      if (!spec) {
        fail(`${lib}/package.json 缺少 dependencies["${name}"]`);
        consistent = false;
      } else specs[`${lib}/${name}`] = spec;
    }
  }
  for (const name of ["@weui-skill/core", "@weui-skill/styles"]) {
    const values = Object.entries(specs)
      .filter(([k]) => k.endsWith(`/${name}`))
      .map(([, v]) => v);
    if (values.length === libs.length && new Set(values).size > 1) {
      fail(`${name} 依赖说明符三库不一致：${JSON.stringify(values)}`);
      consistent = false;
    }
  }
  if (consistent) ok();
}

// ---------- e) 导出组件集合 ----------
function componentExportsOf(lib) {
  const src = read(lib, "src/index.ts");
  const names = new Set();
  for (const m of src.matchAll(/^export \{([^}]+)\} from "\.\/components\/[^"]+";/gm)) {
    for (const raw of m[1].split(",")) {
      let part = raw.trim();
      if (!part || part.startsWith("type ")) continue;
      part = part.replace(/^.*\s+as\s+/, "").trim();
      names.add(part);
    }
  }
  return names;
}
{
  const sets = Object.fromEntries(libs.map((l) => [l, componentExportsOf(l)]));
  const reactSet = sets["packages/react"];
  let consistent = true;
  for (const lib of ["packages/vue", "packages/svelte"]) {
    const missing = [...reactSet].filter((n) => !sets[lib].has(n));
    if (missing.length) {
      fail(`导出组件缺失：${lib} 未导出 React 已有的 ${missing.join(", ")}`);
      consistent = false;
    }
  }
  if (consistent) ok();
}

// ---------- f) 库脚本薄壳化（防止实现复制回潮）----------
{
  let consistent = true;
  const thinShells = [
    ["scripts/build-entries.mjs", "scripts/shared/entry-common.mjs"],
    ["scripts/build-themes.mjs", "styles/scripts/build-themes.mjs"],
    ["scripts/check-exports.mjs", "scripts/shared/export-common.mjs"],
    ["scripts/verify-css.mjs", "scripts/shared/verify-css-core.mjs"],
  ];
  for (const lib of libs) {
    for (const [rel, marker] of thinShells) {
      const content = read(lib, rel);
      if (!content.includes(marker)) {
        fail(`${lib}/${rel} 未引用共享内核（${marker}），实现可能又被复制回库内`);
        consistent = false;
      }
    }
  }
  if (consistent) ok();
}

// ---------- g) 文档站文案条目一致（docs/content 的 id/title/subtitle/description）----------
{
  const entryRe =
    /id:\s*"(\w+)",\s*\n\s*title:\s*"([^"]+)",\s*\n\s*subtitle:\s*"([^"]+)",[\s\S]*?description:\s*"([^"]+)"/g;
  const docEntries = libs.map((lib) => {
    const map = new Map();
    for (const f of readdirSync(join(workspace, lib, "docs/content"))) {
      if (!/\.(ts|tsx)$/.test(f)) continue;
      const src = readFileSync(join(workspace, lib, "docs/content", f), "utf8");
      for (const m of src.matchAll(entryRe)) {
        map.set(m[1], `${m[2]}|${m[3]}|${m[4]}`);
      }
    }
    return map;
  });
  const union = new Set(libs.flatMap((_, i) => [...docEntries[i].keys()]));
  let consistent = true;
  for (const id of [...union].sort()) {
    const texts = libs.map((_, i) => docEntries[i].get(id));
    if (texts.some((t) => t === undefined)) {
      fail(`docs 文案：条目 ${id} 并非三库都有`);
      consistent = false;
      continue;
    }
    if (new Set(texts).size > 1) {
      fail(`docs 文案：条目 ${id} 的 title/subtitle/description 三库不一致`);
      consistent = false;
    }
  }
  if (consistent && union.size > 0) ok();
}

// ---------- h) 发布配置统一（根 changesets fixed 组 + workspace 版本范围依赖）----------
{
  const codePkgs = ["core", "styles", "react", "vue", "svelte"];
  let consistent = true;
  const rootPkg = JSON.parse(readFileSync(join(workspace, "package.json"), "utf8"));
  if (!Array.isArray(rootPkg.workspaces) || !rootPkg.workspaces.includes("packages/*")) {
    fail("根 package.json 未声明 workspaces: [\"packages/*\"]");
    consistent = false;
  }
  if (rootPkg.devDependencies?.["@changesets/cli"] === undefined) {
    fail("根 package.json 缺少 @changesets/cli devDependency");
    consistent = false;
  }
  const csPath = join(workspace, ".changeset/config.json");
  if (!existsSync(csPath)) {
    fail("根 .changeset/config.json 不存在（发布流程未接入）");
    consistent = false;
  } else {
    const cs = JSON.parse(readFileSync(csPath, "utf8"));
    const fixed = new Set((cs.fixed ?? []).flat());
    const pkgs = Object.fromEntries(
      codePkgs.map((name) => {
        const pkg = JSON.parse(readFileSync(join(workspace, "packages", name, "package.json"), "utf8"));
        return [name, pkg];
      }),
    );
    for (const name of codePkgs) {
      if (!fixed.has(pkgs[name].name)) {
        fail(`.changeset/config.json 的 fixed 组缺少 ${pkgs[name].name}（五个代码包应同版本发布）`);
        consistent = false;
      }
    }
    const versions = new Set(codePkgs.map((name) => pkgs[name].version));
    if (versions.size > 1) {
      fail(`五个代码包版本不一致：${JSON.stringify(Object.fromEntries(codePkgs.map((n) => [pkgs[n].name, pkgs[n].version])))}`);
      consistent = false;
    }
    for (const name of codePkgs) {
      if (existsSync(join(workspace, "packages", name, ".changeset"))) {
        fail(`packages/${name}/.changeset 不应存在（发布配置已统一到根目录）`);
        consistent = false;
      }
      if (pkgs[name].scripts?.prepack === "node scripts/release.mjs pack-rewrite") {
        fail(`packages/${name}/package.json 仍保留旧的 prepack 改写脚本（workspace 依赖不再需要）`);
        consistent = false;
      }
    }
    for (const name of ["react", "vue", "svelte"]) {
      for (const dep of ["core", "styles"]) {
        const spec = pkgs[name].dependencies?.[pkgs[dep].name];
        const expected = `^${pkgs[dep].version}`;
        if (spec !== expected) {
          fail(`packages/${name}/package.json 依赖 ${pkgs[dep].name} 应为 ${expected}（当前：${spec}）`);
          consistent = false;
        }
      }
    }
  }
  if (consistent) ok();
}

// ---------- 报告级：P0 契约测试覆盖扫描（不计入通过/失败）----------
// 覆盖率是三库各自的度量而非一致性断言；关键词扫描粗粒度（宁缺勿滥），
// 未覆盖条目需人工复核后补测。人工校准词见 references/p0-contract.json 的 keywords 字段。
{
  const { scanContractCoverage } = await import("./check-test-contract.mjs");
  const report = scanContractCoverage(libs.map((lib) => lib.replace("packages/", "")), workspace);
  console.log("\nP0 契约测试覆盖（报告级，不计入检查项）：");
  for (const [lib, r] of Object.entries(report)) {
    console.log(`  packages/${lib}: ${r.covered}/${r.total}（${Math.round((r.covered / r.total) * 100)}%），未覆盖 ${r.gaps.length} 条`);
  }
}

// ---------- 汇总 ----------
console.log(`\n三库一致性校验（工作目录：${workspace}）`);
if (warnings.length) {
  console.log(`\n警告 ${warnings.length} 条：`);
  for (const w of warnings) console.log(`  ! ${w}`);
}
if (errors.length) {
  console.log(`\n错误 ${errors.length} 条：`);
  for (const e of errors) console.log(`  ✗ ${e}`);
  console.log(`\n失败：通过 ${passed} 项，错误 ${errors.length}，警告 ${warnings.length}`);
  process.exit(1);
}
console.log(`\n通过：${passed} 项检查全部一致，0 错误，${warnings.length} 警告`);
