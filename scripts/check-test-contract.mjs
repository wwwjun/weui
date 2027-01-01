#!/usr/bin/env node
/**
 * 测试契约覆盖扫描（P0 冒烟 S3 · references/p0-contract.json）：
 * 对契约表中每条 case，从「检查点 + 预期结果」自动提取关键词
 * （反引号词元、aria-* 属性、onXxx 事件、英文 prop 名），
 * 在三库对应组件的测试文件（*.test.* / *.test.harness.*）全文里做匹配，
 * 输出三库覆盖矩阵与未覆盖清单。
 *
 * 用法：
 *   node scripts/check-test-contract.mjs            # 报告（退出码恒 0）
 *   node scripts/check-test-contract.mjs --strict   # 有未覆盖即退出码 1
 *   --lib=vue                                       # 只扫一个库（react | vue | svelte）
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const workspace = resolveWorkspace(here);
const contract = JSON.parse(readFileSync(join(workspace, "packages/skill/references/p0-contract.json"), "utf8"));

function resolveWorkspace(here) {
  return join(here, "..");
}

const LIBS_ALL = ["react", "vue", "svelte"];
function normalizeLib(name) {
  return name.replace(/^packages\//, "").replace(/^WeUI-/, "").toLowerCase();
}
const libArg = process.argv.find((a) => a.startsWith("--lib="));
const LIBS = libArg ? [normalizeLib(libArg.slice(6))] : LIBS_ALL;
const strict = process.argv.includes("--strict");

/** 核心扫描：对契约表逐条 case 关键词匹配三库测试文本，返回 { [lib]: {covered,total,gaps} }。
 *  供 CLI 与 check-consistency（报告级输出，不计入通过/失败）共用。 */
export function scanContractCoverage(libs = LIBS_ALL, workspaceRoot = workspace) {
  const report = {};
  for (const lib of libs) {
    let covered = 0;
    const gaps = [];
    for (const comp of contract.components) {
      const text = testTextOfRoot(workspaceRoot, lib, comp.component);
      for (const c of comp.cases) {
        const kws = mergeManualKeywords(c, keywordsOf(c));
        const hit = kws.some((k) => text.includes(k));
        if (hit) covered++;
        else gaps.push({ id: c.id, checkpoint: c.checkpoint });
      }
    }
    report[lib] = { covered, total: contract.components.reduce((n, c) => n + c.cases.length, 0), gaps };
  }
  return report;
}

/** 从一条 case 的文案里提取匹配关键词。
 *  Step 2 起支持人工 `keywords` 字段（契约表人工校准措辞盲区，如契约写「键盘」、
 *  测试写「左右键切换」）；人工词与自动词取并集，只增不减，防止校准把真实缺口洗白。 */
function keywordsOf(c) {
  const text = `${c.checkpoint} ${c.expected}`;
  const kws = new Set();
  for (const m of text.matchAll(/`([^`]+)`/g)) {
    const t = m[1].trim();
    if (/^[A-Za-z][\w-]*$/.test(t)) kws.add(t.toLowerCase());
  }
  for (const m of text.matchAll(/\baria-[\w-]+/g)) kws.add(m[0].toLowerCase());
  for (const m of text.matchAll(/\bon[A-Z]\w+/g)) kws.add(m[0].toLowerCase());
  // checkpoint 里的英文词（prop 名等）
  for (const m of c.checkpoint.matchAll(/[A-Za-z][\w-]{2,}/g)) kws.add(m[0].toLowerCase());
  // 「中文引语」：测试名常直接引用文案（如「移除标签」「回到顶部」）
  for (const m of text.matchAll(/[「"]([^」"]{2,12})[」"]/g)) kws.add(m[1].toLowerCase());
  // 纯中文检查点整体与 2-6 字中文片段：测试名多为描述性中文（如「选中日期」「键盘关闭」）
  if (/[\u4e00-\u9fa5]/.test(c.checkpoint)) {
    kws.add(c.checkpoint.replace(/[`'\s]/g, "").toLowerCase());
    for (const m of c.checkpoint.matchAll(/[\u4e00-\u9fa5]{2,6}/g)) kws.add(m[0]);
  }
  return [...kws].filter((k) => k.length >= 2 && !/^(基础|渲染|默认|行为)$/.test(k));
}

/** 人工校准词并入（契约 case 的 keywords 字段，人工审阅测试实际措辞后维护） */
function mergeManualKeywords(c, kws) {
  if (Array.isArray(c.keywords)) kws.push(...c.keywords.map((k) => k.toLowerCase()));
  return kws;
}

/** 契约规范名 → 库内组件文件名/共享模块（三库目录命名一致，映射一份即可） */
const NAME_ALIASES = {
  Checkbox: ["Check"],
  CheckGroup: ["Check"],
  Radio: ["Check"],
  Row: ["Grid"],
  Layout: ["Grid"],
  AvatarGroup: ["Avatar"],
  Portal: ["floating"],
  Floating: ["floating"],
  // DateRangePicker 与 DatePicker 同目录实现，测试也在 DatePicker/ 下
  DateRangePicker: ["DatePicker"],
};

/** 组件名 → 库内测试文件全文：按「组件目录里存在 <Component>.<ext> 文件」解析目录
 *  （同族组件常共用一个目录，如 Checkbox 在 Check/ 下），聚合全部命中目录的测试文本；
 *  "floating" 特指顶层共享模块 _floating（浮层内核，无独立目录） */
const testTextCache = new Map();
function testTextOfRoot(workspaceRoot, lib, component) {
  const key = `${workspaceRoot}:${lib}:${component}`;
  if (testTextCache.has(key)) return testTextCache.get(key);
  const names = NAME_ALIASES[component] ?? [component];
  const compRoot = join(workspaceRoot, "packages", lib, "src/components");
  const dirs = new Set();
  for (const name of names) {
    if (name === "floating") {
      // 顶层共享模块：components/_floating.test.tsx 等
      if (existsSync(compRoot)) {
        for (const f of readdirSync(compRoot)) {
          if (/^_floating.*\.test\.[tj]sx?$/.test(f)) dirs.add(compRoot);
        }
      }
      continue;
    }
    if (existsSync(compRoot)) {
      for (const d of readdirSync(compRoot, { withFileTypes: true })) {
        if (!d.isDirectory()) continue;
        const full = join(compRoot, d.name);
        for (const f of readdirSync(full)) {
          // Check.test.ts / Check.tsx / Checkbox.vue 都视作组件文件（去扩展名与 .test 后缀）
          if (f.replace(/\.(tsx|ts|vue|svelte)$/, "").replace(/\.test$/, "") === name) dirs.add(full);
        }
      }
    }
  }
  let text = "";
  for (const dir of dirs) {
    for (const f of readdirSync(dir)) {
      if (/\.test\.[tj]sx?$|test\.harness\.svelte$/.test(f)) text += readFileSync(join(dir, f), "utf8").toLowerCase();
    }
  }
  testTextCache.set(key, text);
  return text;
}

const isCli =
  process.argv[1] &&
  import.meta.url === (await import("node:url")).pathToFileURL(resolve(process.argv[1])).href;
const report = isCli || strict ? scanContractCoverage(LIBS) : null;

if (report) {
console.log("P0 契约覆盖扫描（关键词匹配 · 粗粒度）");
for (const lib of LIBS) {
  const r = report[lib];
  const pct = Math.round((r.covered / r.total) * 100);
  console.log(`\npackages/${lib}: ${r.covered}/${r.total}（${pct}%）`);
  for (const g of r.gaps) console.log(`  未覆盖 ${g.id} ${g.checkpoint}`);
}

if (strict) {
  const gaps = LIBS.flatMap((l) => report[l].gaps.length);
  if (gaps.some((n) => n > 0)) process.exit(1);
}
}
