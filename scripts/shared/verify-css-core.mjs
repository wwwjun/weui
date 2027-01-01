/**
 * verify-css 公共内核（零依赖，自 WeUI-skill 规范包 verify.mjs 第 7 项裁剪而来）：
 * 三库 scripts/verify-css.mjs 的主体单一来源。检查项：
 *  a) 不出现字面色值；b) 不出现阴影 / 滤镜；c) z-index 只用语义层级 token；
 *  d) 字号 / 间距 / 尺寸 / 描边 / 动效的取值必须来自变量；
 *  e) 组件样式引用的每个 var(--x) 都能在主题（token + 组件变量）或组件样式自身找到定义；
 *  f) style.css 引入了 components/ 下每一个 CSS 与 base.css；
 *  g) 磁盘上的主题文件与重新生成的结果一致（过期则提示重新生成）；
 *  h) 新鲜度：库内全部样式资产与 @weui-skill/styles 规范包逐字节比对。
 *
 * 各库差异通过参数注入：主题生成器来自各库 build-themes.mjs 薄壳；
 * Svelte 的按需条目（styles/entries/*.css）新鲜度经 styleEntries 回调开启。
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { styleFreshness } from "../../packages/styles/scripts/sync-styles.mjs";

function blankCssComments(cssText) {
  return cssText.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}

function declaredCustomProps(cssText) {
  return new Set([...blankCssComments(cssText).matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)].map((m) => m[1]));
}

function usedCustomProps(cssText) {
  return new Set([...blankCssComments(cssText).matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));
}

function walkCss(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkCss(full));
    else if (entry.name.endsWith(".css")) out.push(full);
  }
  return out;
}

// 组件样式里「取值必须来自变量」的属性：字号 / 字重 / 行高 / 字距 / 间距 / 尺寸 / 描边 / 层级 / 动效
const DIMENSION_PROPS = new Set([
  "font-size", "font-weight", "line-height", "letter-spacing", "gap", "column-gap", "row-gap",
  "width", "height", "border-radius", "outline-offset", "z-index", "animation-duration",
  "top", "right", "bottom", "left",
]);
const isDimensionProp = (prop) =>
  DIMENSION_PROPS.has(prop) || /^(padding|margin|border|outline-width|inset|transition(-duration)?|min-|max-)[a-z-]*$/.test(prop);

/**
 * 声明值里「没走变量」的带单位字面量（0 除外）。
 * 去掉 var(...) 与函数名后再找，所以 calc(100% - 8px) 这种藏在函数里的字面量同样会被发现。
 */
function unitLiterals(value) {
  const leftovers = value
    .replace(/var\(([^()]*)\)/g, " ")
    .replace(/calc|max|min|clamp|translate[xy]?|rotate|scale/g, " ")
    .replace(/[(),]/g, " ");
  return leftovers
    .split(/\s+/)
    .filter((t) => /^-?\d*\.?\d+(px|ms|s|em|rem)$/.test(t) && parseFloat(t) !== 0);
}

/**
 * 收集样式问题。参数：
 *   pkgRoot      库包根绝对路径
 *   buildThemeCss / styleNames  主题生成器与风格名清单（各库 build-themes.mjs 薄壳再导出）
 *   styleEntries 可选：() => [{ cssFile, cssContent }]，提供则检查按需样式条目新鲜度（Svelte）
 * 返回 { errors, warns }。
 */
export function collectStyleIssues({ pkgRoot, buildThemeCss, styleNames, styleEntries }) {
  const errors = [], warns = [];
  const root = pkgRoot;
  const compDir = join(root, "src", "components");
  const stylesDir = join(root, "src", "styles");
  if (!existsSync(compDir) || !existsSync(stylesDir)) {
    errors.push("缺 src/components 或 src/styles");
    return { errors, warns };
  }

  const rel = (file) => file.slice(root.length + 1);
  const cssFiles = [...walkCss(compDir), join(stylesDir, "base.css")].filter(existsSync).sort();
  const declaredInStyles = new Set();
  const usedInStyles = new Set();

  for (const file of cssFiles) {
    const css = blankCssComments(readFileSync(file, "utf8"));
    for (const name of declaredCustomProps(css)) declaredInStyles.add(name);
    for (const name of usedCustomProps(css)) usedInStyles.add(name);

    // 用后行断言而不是捕获分隔符：捕获会把上一条声明的结尾分号吃掉，导致隔一条漏一条
    const declRe = /(?<=^|[;{}\n])\s*([a-z-]+)\s*:\s*([^;{}]+);/g;
    let m;
    while ((m = declRe.exec(css))) {
      const prop = m[1];
      const value = m[2].trim();
      const line = css.slice(0, m.index).split("\n").length;
      const at = `${rel(file)}:${line}`;
      if (/(^|[^\w-])#[0-9a-fA-F]{3,8}\b/.test(value) || /\b(rgba?|hsla?)\(/.test(value))
        errors.push(`${at} ${prop} 出现字面色值: ${value.slice(0, 40)}`);
      // 阴影只能取语义层级 token（--elevation-sm/md/lg），不得手写
      if (prop === "box-shadow" && value !== "none" && !/^var\(--elevation-[a-z]+\)$/.test(value))
        errors.push(`${at} box-shadow 未使用语义阴影 token: ${value.slice(0, 40)}`);
      if (/^(text-shadow|filter)$/.test(prop) && value !== "none")
        errors.push(`${at} ${prop} 出现阴影或滤镜: ${value.slice(0, 40)}`);
      if (prop === "z-index" && !/^var\(--z-[\w-]+\)$/.test(value))
        errors.push(`${at} z-index 未使用语义层级 token: ${value}`);
      if (prop === "outline" && /none/.test(value))
        errors.push(`${at} outline: none 会去掉焦点环`);
      // 尺寸取值检查只针对组件样式；base.css 是基础设施（焦点环常量、点击区外扩、视觉隐藏），不在此列
      if (file.startsWith(compDir) && isDimensionProp(prop)) {
        const literals = unitLiterals(value);
        if (literals.length)
          errors.push(`${at} ${prop} 使用了字面尺寸 ${literals.join(" ")}，应改为 var(--…)`);
      }
    }
  }

  // 主题：直接调用生成逻辑得到「应有的定义」，不依赖磁盘上是否已生成
  const themeNames = new Set();
  for (const style of styleNames) {
    try {
      const css = buildThemeCss(style);
      for (const name of declaredCustomProps(css)) themeNames.add(name);
      const onDisk = join(stylesDir, "themes", `${style}.css`);
      if (!existsSync(onDisk)) warns.push(`主题文件未生成（npm run themes）：${rel(onDisk)}`);
      else if (readFileSync(onDisk, "utf8") !== css)
        warns.push(`主题文件已过期，请重新生成：${rel(onDisk)}`);
    } catch (e) {
      errors.push(`主题生成失败（${style}）: ${e.message}`);
    }
  }
  for (const name of usedInStyles) {
    if (!themeNames.has(name) && !declaredInStyles.has(name))
      errors.push(`组件样式引用了未定义的变量 var(${name})`);
  }

  // style.css 必须引入 base.css 与每一个组件 CSS
  const entryPath = join(stylesDir, "style.css");
  if (!existsSync(entryPath)) errors.push("缺 src/styles/style.css");
  else {
    const entry = blankCssComments(readFileSync(entryPath, "utf8"));
    const imported = new Set(
      [...entry.matchAll(/@import\s+["']([^"']+)["']/g)].map((m) => join(dirname(entryPath), m[1])),
    );
    for (const file of cssFiles) {
      if (!imported.has(file)) errors.push(`style.css 未引入 ${rel(file)}`);
    }
  }

  const unused = [...declaredInStyles].filter((n) => !usedInStyles.has(n) && !themeNames.has(n));
  if (unused.length) warns.push(`组件样式声明了但未被引用的变量: ${unused.join(", ")}`);

  // 按需样式条目（可选）：与重新生成的结果比对（缺失/过期只提醒，生成物不入 git）
  if (styleEntries) {
    let entries = [];
    try {
      entries = styleEntries();
    } catch (e) {
      errors.push(`按需样式条目生成失败: ${e.message}`);
    }
    for (const e of entries) {
      const onDisk = join(stylesDir, "entries", e.cssFile);
      if (!existsSync(onDisk)) warns.push(`按需样式未生成（npm run entries）：${rel(onDisk)}`);
      else if (readFileSync(onDisk, "utf8") !== e.cssContent)
        warns.push(`按需样式已过期，请重新生成（npm run entries）：${rel(onDisk)}`);
    }
  }

  // 新鲜度：库内全部样式资产与 @weui-skill/styles 规范包逐字节比对（单一来源，改动请先改规范包再同步）
  const fresh = styleFreshness(root);
  for (const m of fresh.stale) errors.push(`样式与 @weui-skill/styles 不一致：${m}`);
  for (const m of fresh.extra) warns.push(`规范包未登记的组件 CSS（请登记到 @weui-skill/styles）：${m}`);

  return { errors, warns };
}

/** 统一输出：WARN / FAIL 逐行打印 + 汇总行，返回错误数 */
export function reportVerifyCss({ errors, warns }) {
  for (const w of warns) console.log("WARN:", w);
  for (const e of errors) console.log("FAIL:", e);
  console.log(`\n${errors.length} errors, ${warns.length} warnings`);
  return errors.length;
}
