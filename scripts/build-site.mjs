#!/usr/bin/env node
/**
 * 构建 @weui-skill/styles 在线站点到 site/：
 * - 拷贝组件样式树（base.css / style.css / components/**）与主题文件（themes/*.css，现场由 build-themes 生成）
 * - 从 tokens/<风格>/theme.css 解析浅 / 深两套变量，生成 Token 表
 * - 扫描 components/**\/*.css 首行注释，生成 65 份组件 CSS 清单
 * - 套用 scripts/site/index.template.html 输出 site/index.html
 *
 * 用法：node scripts/build-site.mjs   （或 npm run site）
 * 发布：把 site/ 作为静态站点目录发布。
 */
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { buildThemeCss, STYLE_NAMES } from "./build-themes.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = resolve(here, "..");
const SITE_DIR = join(PKG_ROOT, "site");
const TPL_DIR = join(PKG_ROOT, "scripts", "site");

const STYLE_LABELS = { "song-aesthetic": "宋代美学 Song Aesthetic", minimal: "极简主义 Minimal" };

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 取出顶层选择器所在整块（含花括号） */
function extractBlock(css, selector) {
  const lines = css.split("\n");
  const start = lines.findIndex((l) => l.trim() === `${selector} {`);
  if (start === -1) throw new Error(`未找到顶层块：${selector}`);
  let depth = 0;
  const out = [];
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    out.push(line);
    for (const ch of line) {
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
    }
    if (depth === 0 && out.length) return out.join("\n");
  }
  throw new Error(`块 "${selector}" 未闭合`);
}

/** 解析块内所有 --token: value */
function parseVars(block) {
  const vars = new Map();
  const re = /--([a-z0-9-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(block))) vars.set(m[1], m[2].trim());
  return vars;
}

function groupOf(name) {
  if (name.startsWith("color-")) return "颜色 color";
  if (name.startsWith("font-")) return "字体 font";
  if (name.startsWith("text-") || name.startsWith("leading-") || name.startsWith("weight-")) return "文字 text / leading / weight";
  if (name.startsWith("space-") || name === "page-gutter") return "间距 space";
  if (name.startsWith("radius-") || name.startsWith("border-")) return "圆角与边框 radius / border";
  if (name.startsWith("size-")) return "尺寸 size";
  if (name.startsWith("elevation-") || name.startsWith("motion-") || name === "ease") return "阴影与动效 elevation / motion";
  if (name.startsWith("z-")) return "层级 z-index";
  return "其他 other";
}

const GROUP_ORDER = [
  "颜色 color",
  "字体 font",
  "文字 text / leading / weight",
  "间距 space",
  "圆角与边框 radius / border",
  "尺寸 size",
  "阴影与动效 elevation / motion",
  "层级 z-index",
  "其他 other",
];

function swatch(value) {
  if (/^#[0-9a-fA-F]{3,8}$/.test(value)) {
    return `<span class="swatch" style="background:${value}"></span>`;
  }
  return "";
}

function tokenPanel(style, index) {
  const css = readFileSync(join(PKG_ROOT, "tokens", style, "theme.css"), "utf8");
  const light = parseVars(extractBlock(css, ":root"));
  const dark = parseVars(extractBlock(css, '[data-theme="dark"]'));

  const groups = new Map();
  for (const [name, value] of light) {
    const group = groupOf(name);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push([name, value, dark.get(name) ?? value]);
  }

  const sections = GROUP_ORDER.filter((g) => groups.has(g)).map((group) => {
    const rows = groups
      .get(group)
      .map(([name, lightValue, darkValue]) => {
        const lightCell = `${swatch(lightValue)}${escapeHtml(lightValue)}`;
        const darkCell = `${swatch(darkValue)}${escapeHtml(darkValue)}`;
        return `<tr><td>--${escapeHtml(name)}</td><td>${lightCell}</td><td>${darkCell}</td></tr>`;
      })
      .join("\n");
    return `<div class="token-group">
  <h3>${escapeHtml(group)}（${groups.get(group).length}）</h3>
  <table class="token-table">
    <thead><tr><th>变量</th><th>浅色 :root</th><th>深色 [data-theme="dark"]</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>
</div>`;
  });

  const hidden = index === 0 ? "" : " hidden";
  return `<div class="token-panels" data-style-panel="${style}"${hidden}>
  <p class="kicker" style="margin-bottom: var(--space-md);">${escapeHtml(STYLE_LABELS[style] ?? style)} · 共 ${light.size} 个 token</p>
${sections.join("\n")}
</div>`;
}

function listCssFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir).sort((a, b) => a.localeCompare(b, "en"))) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...listCssFiles(full));
    else if (entry.endsWith(".css")) out.push(full);
  }
  return out;
}

function summaryOf(cssFile) {
  const first = readFileSync(cssFile, "utf8").split("\n")[0].trim();
  return first.replace(/^\/\*+\s*/, "").replace(/\s*\*+\/$/, "").trim();
}

function componentCards() {
  const files = listCssFiles(join(PKG_ROOT, "components"));
  return files.map((file) => {
    const rel = relative(PKG_ROOT, file).split("\\").join("/");
    const base = rel.split("/").pop();
    const dirName = rel.split("/").length > 2 ? rel.split("/")[1] : "共享基础";
    const summary = summaryOf(file);
    return `<a class="comp" href="${rel}">
  <b>${escapeHtml(dirName)}<span>${escapeHtml(base)}</span></b>
  <p>${escapeHtml(summary)}</p>
</a>`;
  });
}

function main() {
  rmSync(SITE_DIR, { recursive: true, force: true });
  mkdirSync(SITE_DIR, { recursive: true });

  // 1. 样式资产：三库同构的完整样式树（style.css 的 @import 依赖同目录 base.css 与 components/**）
  cpSync(join(PKG_ROOT, "base.css"), join(SITE_DIR, "base.css"));
  cpSync(join(PKG_ROOT, "style.css"), join(SITE_DIR, "style.css"));
  cpSync(join(PKG_ROOT, "components"), join(SITE_DIR, "components"), { recursive: true });
  cpSync(join(PKG_ROOT, "scripts", "site", "page.css"), join(SITE_DIR, "page.css"));

  // 2. 主题：现场生成，避免依赖 gitignore 的 themes/
  mkdirSync(join(SITE_DIR, "themes"), { recursive: true });
  for (const name of STYLE_NAMES) {
    writeFileSync(join(SITE_DIR, "themes", `${name}.css`), buildThemeCss(name));
  }

  // 3. 页面数据
  const importCount = (readFileSync(join(PKG_ROOT, "style.css"), "utf8").match(/@import\s+"/g) || []).length;
  const cards = componentCards();
  const cssCount = cards.length;
  const compDirCount = readdirSync(join(PKG_ROOT, "components"), { withFileTypes: true }).filter((d) => d.isDirectory()).length;
  const tokenPanels = STYLE_NAMES.map((name, i) => tokenPanel(name, i)).join("\n");

  let html = readFileSync(join(TPL_DIR, "index.template.html"), "utf8");
  html = html
    .replaceAll("{{COMPONENT_COUNT}}", String(cssCount))
    .replaceAll("{{COMP_DIR_COUNT}}", String(compDirCount))
    .replaceAll("{{IMPORT_COUNT}}", String(importCount))
    .replaceAll("{{STYLE_COUNT}}", String(STYLE_NAMES.length))
    .replace("<!--TOKEN_TABLES-->", tokenPanels)
    .replace("<!--COMPONENT_LIST-->", `<div class="comp-grid">\n${cards.join("\n")}\n</div>`);
  writeFileSync(join(SITE_DIR, "index.html"), html);

  console.log(`站点已生成：site/（${cssCount} 份组件 CSS / ${compDirCount} 个组件目录 / ${importCount} 条 @import / ${STYLE_NAMES.length} 套主题）`);
}

main();
