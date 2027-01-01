#!/usr/bin/env node
/**
 * 样式同步（@weui-skill/styles → 三库）：三库样式资产的单一事实来源在本包，
 * 库内文件全部是本脚本的生成物，不手改。
 *
 * 同步内容（库内路径保持原样，既有工具链不动）：
 *   - src/components 下的组件 CSS  ← components（同名相对路径，逐字节拷贝）
 *   - src/styles/base.css       ← base.css
 *   - src/styles/recipes/*.css  ← recipes/*
 *   - tokens/<style>/theme.css  ← tokens/*
 *   - src/styles/themes/*.css   ← build-themes.mjs 生成（与库内 `npm run themes` 等价）
 *   - src/styles/style.css      ← style.css 的 import 段 + 各库包名头注释
 *   - docs/docs.css             ← docs.css（文档站骨架样式，三库逐字节相同）
 *
 * 用法：node scripts/sync-styles.mjs            写入三库
 *       node scripts/sync-styles.mjs --check    只比对不写入，打印差异（退出码 1 = 有差异）
 * 也可作为模块：import { styleFreshness } from ".../sync-styles.mjs"（verify-css 的新鲜度检查用）
 */
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { buildThemeCss, STYLE_NAMES } from "./build-themes.mjs";

const here = dirname(fileURLToPath(import.meta.url));
/** 规范包根（@weui-skill/styles） */
export const CANONICAL_ROOT = join(here, "..");

/** 三库位置与包名（monorepo：packages/styles 的兄弟目录 packages/{react,vue,svelte}） */
export const LIBS = {
  react: { root: join(CANONICAL_ROOT, "..", "react"), pkg: "@weui-skill/react" },
  vue: { root: join(CANONICAL_ROOT, "..", "vue"), pkg: "@weui-skill/vue" },
  svelte: { root: join(CANONICAL_ROOT, "..", "svelte"), pkg: "@weui-skill/svelte" },
};

function walkCss(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkCss(full, out);
    else if (entry.name.endsWith(".css")) out.push(full);
  }
  return out;
}

/** 规范侧「组件 CSS 相对路径 → 绝对路径」表（相对包根，如 components/Icon/icon.css） */
function canonicalComponentCss() {
  const dir = join(CANONICAL_ROOT, "components");
  return walkCss(dir).map((abs) => [relative(CANONICAL_ROOT, abs).split("\\").join("/"), abs]);
}

/** 各库 style.css 的头注释（import 段与规范包完全一致） */
function libStyleCss(libPkg) {
  const imports = readFileSync(join(CANONICAL_ROOT, "style.css"), "utf8")
    .split("\n")
    .filter((l) => l.startsWith("@import"))
    .map((l) => l.replace('"./components/', '"../components/'));
  return [
    "/*",
    ` * ${libPkg} 样式入口。`,
    ` * 使用方：import "${libPkg}/style.css" + import "${libPkg}/themes/song-aesthetic.css"。`,
    " * 单一来源：@weui-skill/styles（scripts/sync-styles.mjs 生成，请勿手改）。",
    " * 组件 CSS 不写具体取值，只引用语义 token 与主题里的组件变量；视觉取值集中在主题文件。",
    " * 新增组件：先在 @weui-skill/styles 登记 CSS 与 @import，再运行同步。",
    " */",
    ...imports,
    "",
  ].join("\n");
}

/**
 * 新鲜度检查：比对某库样式资产与规范包。返回
 *   stale  — 内容不一致或缺失的库内文件（相对库根路径）
 *   extra  — 库内有、规范包没有的组件 CSS（新增组件忘了登记时会出现）
 */
export function styleFreshness(libRoot) {
  const stale = [];
  const extra = [];
  const libRel = (abs) => relative(libRoot, abs).split("\\").join("/");

  // 1) 组件 CSS
  const canonicalMap = new Map(canonicalComponentCss());
  for (const [rel, abs] of canonicalMap) {
    const libFile = join(libRoot, "src", rel);
    if (!existsSync(libFile)) stale.push(`src/${rel}（缺失，请运行同步）`);
    else if (readFileSync(libFile, "utf8") !== readFileSync(abs, "utf8")) stale.push(`src/${rel}（与规范包不一致，请运行同步）`);
  }
  const libCompDir = join(libRoot, "src", "components");
  for (const abs of walkCss(libCompDir)) {
    const rel = libRel(abs).replace(/^src\/components\//, "components/");
    if (!canonicalMap.has(rel)) extra.push(libRel(abs));
  }

  // 2) base.css / recipes / tokens / docs.css（文档站骨架样式）
  for (const [rel, srcRel] of [
    ["src/styles/base.css", "base.css"],
    ["docs/docs.css", "docs.css"],
    ...STYLE_NAMES.map((n) => [`src/styles/recipes/${n}.css`, `recipes/${n}.css`]),
    ...STYLE_NAMES.map((n) => [`tokens/${n}/theme.css`, `tokens/${n}/theme.css`]),
  ]) {
    const libFile = join(libRoot, rel);
    const canon = join(CANONICAL_ROOT, srcRel);
    if (!existsSync(libFile)) stale.push(`${rel}（缺失，请运行同步）`);
    else if (readFileSync(libFile, "utf8") !== readFileSync(canon, "utf8")) stale.push(`${rel}（与规范包不一致，请运行同步）`);
  }

  // 3) themes（生成物）与 style.css（生成头注释 + 规范 import 段）
  const libName = Object.values(LIBS).find((l) => l.root === libRoot)?.pkg;
  for (const name of STYLE_NAMES) {
    const expected = buildThemeCss(name);
    const onDisk = join(libRoot, "src", "styles", "themes", `${name}.css`);
    if (!existsSync(onDisk)) stale.push(`src/styles/themes/${name}.css（缺失，请运行 npm run themes）`);
    else if (readFileSync(onDisk, "utf8") !== expected) stale.push(`src/styles/themes/${name}.css（已过期，请运行 npm run themes）`);
  }
  if (libName) {
    const expected = libStyleCss(libName);
    const onDisk = join(libRoot, "src", "styles", "style.css");
    if (!existsSync(onDisk)) stale.push("src/styles/style.css（缺失，请运行同步）");
    else if (readFileSync(onDisk, "utf8") !== expected) stale.push("src/styles/style.css（与规范 import 段不一致，请运行同步）");
  }

  return { stale, extra };
}

/** 同步单个库（写入全部生成物） */
export function syncLib(libRoot, libPkg) {
  for (const [rel, abs] of canonicalComponentCss()) {
    const dest = join(libRoot, "src", rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(abs, dest);
  }
  copyFileSync(join(CANONICAL_ROOT, "base.css"), join(libRoot, "src", "styles", "base.css"));
  mkdirSync(join(libRoot, "docs"), { recursive: true });
  copyFileSync(join(CANONICAL_ROOT, "docs.css"), join(libRoot, "docs", "docs.css"));
  for (const name of STYLE_NAMES) {
    copyFileSync(join(CANONICAL_ROOT, "recipes", `${name}.css`), join(libRoot, "src", "styles", "recipes", `${name}.css`));
    copyFileSync(join(CANONICAL_ROOT, "tokens", name, "theme.css"), join(libRoot, "tokens", name, "theme.css"));
    writeFileSync(join(libRoot, "src", "styles", "themes", `${name}.css`), buildThemeCss(name));
  }
  writeFileSync(join(libRoot, "src", "styles", "style.css"), libStyleCss(libPkg));
}

function main() {
  const checkOnly = process.argv.includes("--check");
  let dirty = false;
  for (const [name, { root, pkg }] of Object.entries(LIBS)) {
    if (!existsSync(root)) {
      console.log(`跳过 ${name}（目录不存在：${root}）`);
      continue;
    }
    if (checkOnly) {
      const { stale, extra } = styleFreshness(root);
      for (const m of stale) console.log(`STALE [${name}]: ${m}`);
      for (const m of extra) console.log(`EXTRA [${name}]: ${m}`);
      if (stale.length || extra.length) dirty = true;
    } else {
      syncLib(root, pkg);
      console.log(`已同步 ${name}（${pkg}）← @weui-skill/styles`);
    }
  }
  if (checkOnly) {
    console.log(dirty ? "\n存在差异，请运行 node scripts/sync-styles.mjs" : "\n三库样式与规范包一致");
    process.exit(dirty ? 1 : 0);
  }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (isMain) main();
