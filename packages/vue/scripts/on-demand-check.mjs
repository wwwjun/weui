#!/usr/bin/env node
/**
 * 按需引入回归检查（npm run check:on-demand）。
 *
 * 验证三种使用方式端到端可用：
 *  A) 整包入口：import { Button } from "@weui-skill/vue" → bundler 摇树后
 *     产物不应包含未使用组件（Table / Tree）的代码。
 *  B) 深路径入口：@weui-skill/vue/components/Button + components/Button/style.css
 *     → 只包含 Button 的依赖闭包。
 *  C) resolver：dist/resolver.js 的映射与 exports 子路径逐项可解析。
 *
 * 产物写在 scripts/.ondemand-check/ 下，脚本结束删除。
 * 退出码非 0 表示按需引入链路损坏（需先 npm run build）。
 */
import { build } from "vite";
import { mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PKG = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(PKG, "dist");
const scratch = join(PKG, "scripts/.ondemand-check");

rmSync(scratch, { recursive: true, force: true });
mkdirSync(scratch, { recursive: true });

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

/** 构建一个用例：entryCode 是入口 main.ts 内容；返回 { js, css, bytes } */
async function buildCase(name, entryCode) {
  const dir = join(scratch, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "main.ts"), entryCode);
  writeFileSync(
    join(dir, "index.html"),
    `<!doctype html><div id="app"></div><script type="module" src="./main.ts"></script>`,
  );
  await build({
    root: dir,
    logLevel: "error",
    build: {
      outDir: join(dir, "out"),
      emptyOutDir: true,
      minify: true,
      rollupOptions: { output: { entryFileNames: "[name].js", chunkFileNames: "[name].js" } },
    },
  });
  const files = walkFiles(join(dir, "out"));
  const jsFiles = files.filter((f) => f.endsWith(".js"));
  const js = jsFiles.map((f) => readFileSync(f, "utf8")).join("\n");
  const cssFiles = files.filter((f) => f.endsWith(".css"));
  const jsBytes = jsFiles.reduce((s, f) => s + statSync(f).size, 0);
  const cssBytes = cssFiles.reduce((s, f) => s + statSync(f).size, 0);
  return { js, cssText: cssFiles.map((f) => readFileSync(f, "utf8")).join("\n"), jsBytes, cssBytes, fileCount: files.length };
}

let failed = 0;
function check(label, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failed++;
}

// ---------- A) 整包入口 + bundler 摇树 ----------

const full = await buildCase("full", `import { createApp, h } from "vue";
import { Button } from "${DIST}/index.js";
import "${DIST}/style.css";
createApp({ render: () => h(Button, () => "hi") }).mount("#app");
`);
check("A: 摇树后不含 Table 代码", !full.js.includes("ax-table"));
check("A: 摇树后不含 Tree 代码", !full.js.includes("ax-tree"));
check("A: 含 Button 代码", full.js.includes("ax-button"));

// ---------- B) 深路径入口（样式走 style.js 模块图，bundler 去重） ----------

const deep = await buildCase("deep", `import { createApp, h } from "vue";
import { Button } from "${DIST}/components/Button/index.js";
import "${DIST}/components/Button/style.js";
createApp({ render: () => h(Button, () => "hi") }).mount("#app");
`);
check("B: 含 Button 代码", deep.js.includes("ax-button"));
check("B: 不含 Table 代码", !deep.js.includes("ax-table"));
check("B: 不含 Tree 代码", !deep.js.includes("ax-tree"));
check("B: 样式含 Button 样式", deep.cssText.includes("ax-button"));
check("B: 样式含 base.css", deep.cssText.includes("--focus-ring-width:"));

// ---------- D) 多组件深路径：模块图去重 ----------

const multi = await buildCase("multi", `import { createApp, h } from "vue";
import { Button } from "${DIST}/components/Button/index.js";
import { Select } from "${DIST}/components/Select/index.js";
import "${DIST}/components/Button/style.js";
import "${DIST}/components/Select/style.js";
createApp({ render: () => h(Button, () => "hi") }).mount("#app");
`);
/** 统计所有 css 产物里某标记出现次数（去重后应恰好 1 次） */
function countInCss(text, needle) {
  return text.split(needle).length - 1;
}
check("D: 含 Button 与 Select 样式", multi.cssText.includes("ax-button") && multi.cssText.includes("ax-select"));
check("D: base.css 只打一份", countInCss(multi.cssText, "--focus-ring-width:") === 1, `出现 ${countInCss(multi.cssText, "--focus-ring-width:")} 次`);
check("D: Button 样式只打一份", countInCss(multi.cssText, "ax-button--primary") === 1, `出现 ${countInCss(multi.cssText, "ax-button--primary")} 次`);

// ---------- C) resolver 契约 ----------

const { WeuiVueResolver } = await import(`file://${DIST}/resolver.js`);
const r = WeuiVueResolver();
const button = r("AxButton");
const carousel = r("AxCarousel");
const layoutHeader = r("AxLayoutHeader");
const toast = r("AxToast");
check("C: AxButton → default 导入", !!button && button.from.includes("/components/Button") && !button.name, JSON.stringify(button));
check("C: AxCarousel → 具名导入", !!carousel && carousel.name === "Carousel" && carousel.from.includes("/components/Carousel"), JSON.stringify(carousel));
check("C: AxLayoutHeader → 具名导入", !!layoutHeader && layoutHeader.name === "LayoutHeader", JSON.stringify(layoutHeader));
check("C: AxToast 附带按需样式模块", !!toast && toast.sideEffects?.endsWith("/components/Toast/style"), JSON.stringify(toast));
check("C: 未命中返回 undefined", r("AxNotExist") === undefined);

// dist/components/ 下每个目录都必须有完整的深路径产物（index.js / index.d.ts / style.js）
const missingProducts = [];
for (const entry of readdirSync(join(DIST, "components"), { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  for (const suffix of ["index.js", "index.d.ts", "style.js"]) {
    const p = join(DIST, "components", entry.name, suffix);
    try {
      statSync(p);
    } catch {
      missingProducts.push(`${entry.name}/${suffix}`);
    }
  }
}
// ---------- E) dist 产物共享唯一性（防构建配置退化成重复内联） ----------

// rolldown 应把共享模块抽成单一 chunk、组件入口退化为 re-export 门面；
// 这些断言保证任何一次构建后共享代码仍然只有一份（JS 侧的"按需去重"）。

const distJsFiles = walkFiles(DIST).filter((f) => f.endsWith(".js") && !f.endsWith(".d.ts"));
const distJs = distJsFiles.map((f) => readFileSync(f, "utf8"));
const filesContaining = (needle) => distJs.filter((s) => s.includes(needle)).length;

// 共享工具的实现体只允许出现在一个 chunk 里（各工具取实现内的独特标识）
check("E: _floating 实现只有一份", filesContaining("axFloatingRootId") === 1, `${filesContaining("axFloatingRootId")} 个文件含 _floating 实现`);
check("E: _date 实现只有一份", filesContaining('"yyyy') === 1, `${filesContaining('"yyyy')} 个文件含 _date 实现`);
check("E: _hooks 实现只有一份", filesContaining("[disabled],[aria-disabled='true']") === 1, `${filesContaining("[disabled],[aria-disabled='true']")} 个文件含 _hooks 实现`);

// 组件实现唯一：Button/Icon 的类名标记只应出现在实现它自己的 chunk 中
check("E: Button 实现只有一份", filesContaining("ax-button") === 1, `${filesContaining("ax-button")} 个文件含 ax-button`);
check("E: Icon 实现只有一份", filesContaining("ax-icon") === 1, `${filesContaining("ax-icon")} 个文件含 ax-icon`);

// 入口必须是纯 re-export 门面：63 个 index.js 合计应远小于组件实现体积
const facadeBytes = distJsFiles
  .filter((f) => f.includes(`${DIST}/components/`) && f.endsWith("/index.js"))
  .reduce((s, f) => s + statSync(f).size, 0);
check("E: 组件入口是 re-export 门面", facadeBytes < 8192, `63 个 index.js 合计 ${facadeBytes} bytes`);

check("E: 组件深路径产物齐全", missingProducts.length === 0, missingProducts.slice(0, 3).join("; "));

// ---------- F) 依赖样式连带（防 rolldown 丢弃跨入口 style import 回归） ----------

const depPop = await buildCase("dep-popconfirm", `import { createApp, h } from "vue";
import { Popconfirm } from "${DIST}/components/Popconfirm/index.js";
import "${DIST}/components/Popconfirm/style.js";
createApp({ render: () => h(Popconfirm) }).mount("#app");
`);
check("F: Popconfirm 带 Button 样式", depPop.cssText.includes("ax-button") && depPop.cssText.includes("ax-popconfirm"));
check("F: Popconfirm 带 Spinner 样式（传递依赖）", depPop.cssText.includes("ax-spinner"), `css ${depPop.cssBytes}B`);

const depImg = await buildCase("dep-image", `import { createApp, h } from "vue";
import { Image } from "${DIST}/components/Image/index.js";
import "${DIST}/components/Image/style.js";
createApp({ render: () => h(Image) }).mount("#app");
`);
check("F: Image 带 Icon 样式", depImg.cssText.includes("ax-icon"));
check("F: Image 带 Modal 样式", depImg.cssText.includes("ax-modal"));

const depInput = await buildCase("dep-input", `import { createApp, h } from "vue";
import { Input } from "${DIST}/components/Input/index.js";
import "${DIST}/components/Input/style.js";
createApp({ render: () => h(Input) }).mount("#app");
`);
check("F: Input 带 Field 样式", depInput.cssText.includes("ax-field"));

// ---------- F2) 全部「有跨目录依赖」目录：依赖样式连带（防 rolldown 丢 import 回归的完整覆盖） ----------
// 逐目录真实 consumer 构建：样式产物必须包含 base + 浮动（按需）+ 依赖闭包内每个目录 + 自身 css 的标记。

const SRC_COMPONENTS = join(PKG, "src/components");
const compDirs = readdirSync(SRC_COMPONENTS, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
const ownCssFiles = (dir) =>
  readdirSync(join(SRC_COMPONENTS, dir))
    .filter((f) => f.endsWith(".css") && !f.startsWith("_"))
    .sort();
const srcCodeFiles = (dir) =>
  readdirSync(join(SRC_COMPONENTS, dir)).filter(
    (f) => /\.(vue|ts)$/.test(f) && !f.endsWith(".test.ts") && f !== "index.ts" && f !== "style.ts",
  );
const depDirsOf = (dir) => {
  const deps = new Set();
  for (const f of srcCodeFiles(dir)) {
    const src = readFileSync(join(SRC_COMPONENTS, dir, f), "utf8");
    for (const m of src.matchAll(/from "\.\.\/(\w+)[/"]/g)) {
      if (compDirs.includes(m[1]) && m[1] !== dir) deps.add(m[1]);
    }
  }
  return [...deps];
};
const usesFloatingDir = (dir) => {
  for (const f of srcCodeFiles(dir)) {
    const src = readFileSync(join(SRC_COMPONENTS, dir, f), "utf8");
    if (src.includes("useFloating") || src.includes('from "../_floating"')) return true;
  }
  return false;
};
const closureOf = (dir) => {
  const seen = new Set();
  const stack = [...depDirsOf(dir)];
  while (stack.length) {
    const cur = stack.pop();
    if (seen.has(cur) || cur === dir) continue;
    seen.add(cur);
    stack.push(...depDirsOf(cur));
  }
  return [...seen].sort();
};

// 每目录一个跨全部组件 css 唯一的类名标记（用于在压缩后的产物 css 里定位该目录样式是否到达）
const classOwners = new Map();
for (const dir of compDirs) {
  for (const f of ownCssFiles(dir)) {
    const text = readFileSync(join(SRC_COMPONENTS, dir, f), "utf8");
    for (const m of text.matchAll(/\.(ax-[a-z0-9_-]+)/g)) {
      if (!classOwners.has(m[1])) classOwners.set(m[1], new Set());
      classOwners.get(m[1]).add(dir);
    }
  }
}
const cssMarkerOf = (dir) => {
  const cands = [];
  for (const f of ownCssFiles(dir)) {
    const text = readFileSync(join(SRC_COMPONENTS, dir, f), "utf8");
    for (const m of text.matchAll(/\.(ax-[a-z0-9_-]+)/g)) {
      const owners = classOwners.get(m[1]);
      if (owners.size === 1 && owners.has(dir)) cands.push(m[1]);
    }
  }
  return cands.sort((a, b) => a.length - b.length || a.localeCompare(b))[0];
};

const depDirs = compDirs.filter((d) => closureOf(d).length > 0).sort();
const f2Failures = [];
for (const dir of depDirs) {
  const closureDirs = [...closureOf(dir), dir];
  const expectFloating = usesFloatingDir(dir) || closureOf(dir).some(usesFloatingDir);
  const out = await buildCase(`f2-${dir}`, `import { createApp, h } from "vue";
import * as C from "${DIST}/components/${dir}/index.js";
import "${DIST}/components/${dir}/style.js";
window.__C = C;
createApp({ render: () => h("div") }).mount("#app");
`);
  const missingCss = closureDirs.filter((d) => !out.cssText.includes("." + cssMarkerOf(d)));
  const baseOk = out.cssText.includes(".ax-visually-hidden");
  const floatOk = expectFloating ? out.cssText.includes(".ax-floating") : true;
  if (missingCss.length || !baseOk || !floatOk) {
    f2Failures.push(
      `${dir}: 缺 [${missingCss.join(",")}]${baseOk ? "" : " base缺失"}${floatOk ? "" : " floating缺失"}`,
    );
  }
}
check(
  `F2: 全部有依赖目录（${depDirs.length} 个）的依赖样式齐全`,
  f2Failures.length === 0 && depDirs.length >= 29,
  f2Failures.slice(0, 4).join("; ") || `${depDirs.length} 个目录实建通过`,
);

// ---------- 汇总 ----------

console.log("");
console.log(`产物体积对比（含 vue 运行时）：
  A 整包+摇树     js ${full.jsBytes} bytes, css ${full.cssBytes} bytes
  B 深路径(1组件)  js ${deep.jsBytes} bytes, css ${deep.cssBytes} bytes
  D 深路径(2组件)  js ${multi.jsBytes} bytes, css ${multi.cssBytes} bytes`);

rmSync(scratch, { recursive: true, force: true });

if (failed > 0) {
  console.error(`\n按需引入检查失败：${failed} 项`);
  process.exit(1);
}
console.log("\n按需引入检查全部通过");
