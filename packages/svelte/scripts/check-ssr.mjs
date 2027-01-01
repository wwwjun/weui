#!/usr/bin/env node
/**
 * SSR 冒烟：用 Vite 打一个 SSR 入口（全量组件导出 + svelte/server 的 render），
 * 对每个导出组件用最小 props 在 Node 里 render 一次。
 *
 * 目的：保证全部导出组件都不会在服务端渲染时触碰 DOM（document / window）而抛错，
 * 并审查 SSR 输出里的 id 引用（aria-* 悬空/重复/未定义值）。
 * 注意：svelte/server 的 render() 返回惰性结果，必须读取 .body 才真正渲染。
 * 新增组件若缺必填 props 在这里报错，把最小 props 补进下方 PROPS 即可。
 *
 * 用法：npm run check:ssr（check 链尾会自动跑）
 */
import { build } from "vite";
import { JSDOM } from "jsdom";
import { createRawSnippet } from "svelte";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = join(root, ".ssr-check");
const out = join(tmp, "out");

/** 最小文本 snippet（Banner/Tooltip/trigger 等需要 snippet 的组件用） */
const text = (t) => createRawSnippet(() => ({ render: () => `<span>${t}</span>` }));

/**
 * 各组件的「最小可渲染 props」；未列出的组件用空对象渲染。
 * 注意：svelte/server 的 render() 是惰性的，必须读取返回的 body 才真正执行渲染，
 * 因此 snippe t / 必填 props 缺失会在这里暴露。
 */
const PROPS = {
  Floating: { open: false, onClose() {} },
  Icon: { name: "check" },
  Tabs: { items: [{ key: "a", label: "A" }] },
  Breadcrumb: { items: [{ title: "首页" }] },
  Pagination: { total: 50 },
  Menu: { items: [{ key: "a", label: "A" }] },
  Dropdown: { items: [{ key: "a", label: "A" }], trigger: text("更多操作") },
  Select: { options: [{ value: "a", label: "A" }] },
  Modal: { open: false },
  Drawer: { open: false },
  Toast: { open: false },
  Notification: { open: false },
  Segmented: { options: [{ label: "A", value: "a" }] },
  AutoComplete: { options: [{ value: "a" }] },
  Tree: { data: [{ key: "a", title: "A" }] },
  TreeSelect: { data: [{ key: "a", title: "A" }] },
  Cascader: { options: [{ key: "a", title: "A" }] },
  Transfer: { data: [{ key: "a", title: "A" }] },
  Table: { columns: [{ key: "a", title: "A" }], data: [] },
  Anchor: { items: [{ id: "a", title: "A" }] },
  Accordion: { items: [{ key: "a", title: "A", content: "x" }] },
  Steps: { items: [{ title: "A" }] },
  Statistic: { title: "A", value: 1 },
  Timeline: { items: [{ key: "a", title: "A", time: "2026" }] },
  Descriptions: { items: [{ label: "A", value: "B" }] },
  Result: { title: "OK" },
  Field: {
    htmlFor: "x",
    ids: { helperId: "h", errorId: "e", countId: "c" },
    children: createRawSnippet(() => ({ render: () => '<input id="x" />' })),
  },
  Link: { href: "#" },
  Image: { src: "" },
  List: { items: [{ key: "a", title: "A" }] },
  Banner: { children: text("提示") },
  FloatButton: { children: text("＋") },
  FloatButtonGroup: { children: text("＋") },
  Tooltip: { title: "提示", children: text("触发") },
  Popconfirm: { title: "确认", trigger: text("删除") },
  Popover: { content: "内容", trigger: text("说明") },
  Carousel: { slides: [text("一"), text("二")] },
};

/** 引用型 aria 属性：SSR 输出里引用的 id 必须出现在同一份 HTML 中 */
const REF_ATTRS = [
  "aria-labelledby",
  "aria-describedby",
  "aria-controls",
  "aria-owns",
  "aria-activedescendant",
  "aria-details",
  "aria-errormessage",
  "aria-flowto",
];

/** 审查一份 SSR HTML 的 id 引用完整性，返回问题列表 */
function auditRefs(html) {
  const doc = new JSDOM(`<body>${html}</body>`).window.document;
  const errs = [];
  const ids = new Set();
  for (const el of doc.querySelectorAll("[id]")) {
    const id = el.id;
    if (id.trim() === "") errs.push(`空 id <${el.tagName.toLowerCase()}>`);
    else if (ids.has(id)) errs.push(`重复 id "${id}"`);
    ids.add(id);
  }
  // 原生关联属性：label/for 指向的控件
  for (const el of doc.querySelectorAll("label[for]")) {
    const target = (el.getAttribute("for") ?? "").trim();
    if (target === "") errs.push("label[for] 为空");
    else if (/undefined|null/.test(target)) errs.push(`label[for]="${target}"（未定义值）`);
    else if (!ids.has(target)) errs.push(`label[for]="${target}" 指向不存在的 id`);
  }
  for (const attr of REF_ATTRS) {
    for (const el of doc.querySelectorAll(`[${attr}]`)) {
      for (const id of (el.getAttribute(attr) ?? "").trim().split(/\s+/).filter(Boolean)) {
        if (/undefined|null|\[object/.test(id)) errs.push(`${attr}="${id}"（未定义值）`);
        else if (!ids.has(id)) errs.push(`${attr}="${id}" 指向不存在的 id`);
      }
    }
  }
  return errs;
}

const entryCode = `export * from "../src/index.ts";\nexport { render } from "svelte/server";\n`;

let failed = false;
try {
  mkdirSync(tmp, { recursive: true });
  const entryFile = join(tmp, "entry.js");
  writeFileSync(entryFile, entryCode);

  await build({
    root,
    logLevel: "error",
    build: {
      ssr: entryFile,
      outDir: out,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: "entry.mjs" } },
    },
  });

  const mod = await import(pathToFileURL(join(out, "entry.mjs")).href);
  const { render, ...rest } = mod;
  const names = Object.keys(rest).filter((name) => /^[A-Z]/.test(name) && typeof rest[name] === "function");

  const failures = [];
  const refIssues = [];
  let refCount = 0;
  for (const name of names) {
    try {
      const { body } = render(rest[name], { props: PROPS[name] ?? {} });
      for (const issue of auditRefs(body)) refIssues.push([name, issue]);
    } catch (error) {
      failures.push([name, String(error?.message ?? error).split("\n")[0]]);
    }
  }

  if (failures.length > 0) {
    failed = true;
    console.error(`SSR 冒烟失败 ${failures.length} / ${names.length}：`);
    for (const [name, msg] of failures) console.error(`  - ${name}: ${msg}`);
  } else {
    console.log(`SSR 冒烟通过：${names.length} 个导出组件全部可在服务端渲染`);
  }
  if (refIssues.length > 0) {
    failed = true;
    console.error(`SSR 输出 id 引用问题 ${refIssues.length} 条：`);
    for (const [name, issue] of refIssues) console.error(`  - ${name}: ${issue}`);
  } else {
    console.log(`SSR 输出 id 引用完整：${names.length} 个导出均无悬空/重复引用（aria-* 与 label[for]）`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failed) process.exit(1);
