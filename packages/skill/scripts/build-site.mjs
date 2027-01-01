#!/usr/bin/env node
/**
 * 组装 WeUI-skill 在线站点到 pages/dist/：
 * - pages/index.html（生态总览 + 项目切换）
 * - styles/<风格>/preview → <风格>/（两套风格包预览站）
 * - pages/sites/core → core/（WeUI-core 站点）
 * - pages/sites/styles → styles/（WeUI-styles 站点）
 *
 * 用法：node scripts/build-site.mjs   （或 npm run site）
 * GitHub Pages 工作流以 pages/dist 为静态站点目录。
 */
import { cpSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const dist = join(root, "pages", "dist");

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

cpSync(join(root, "pages", "index.html"), join(dist, "index.html"));

for (const style of ["minimal", "song-aesthetic"]) {
  const preview = join(root, "styles", style, "preview");
  if (!existsSync(preview)) throw new Error(`缺少风格预览目录：${preview}`);
  cpSync(preview, join(dist, style), { recursive: true });
}

const sitesDir = join(root, "pages", "sites");
if (existsSync(sitesDir)) {
  for (const name of readdirSync(sitesDir)) {
    cpSync(join(sitesDir, name), join(dist, name), { recursive: true });
  }
}

const entries = readdirSync(dist).sort();
console.log(`站点已生成：pages/dist/（${entries.join(" / ")}）`);
