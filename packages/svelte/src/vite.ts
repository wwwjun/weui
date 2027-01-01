import type { Plugin } from "vite";

const PKG = "@weui-skill/svelte";

/**
 * 只处理真实源码模块：排除依赖、虚拟模块与带查询串的子请求
 * （vite-plugin-svelte 会把 `<style>` 拆成 `Foo.svelte?svelte&type=style` 之类的子请求，不能碰）。
 */
function isSourceModule(id: string): boolean {
  if (id.includes("node_modules") || id.startsWith("\0") || id.includes("?")) return false;
  return id.endsWith(".svelte") || /\.[cm]?[jt]sx?$/.test(id);
}

/** 取 from 关键字之前、当前 import/export 语句的起始片段（跨行 import 也能取到整句） */
function statementClause(code: string, fromIndex: number): string | null {
  const before = code.slice(0, fromIndex);
  const re = /\b(?:import|export)\b/g;
  let last = -1;
  let m: RegExpExecArray | null;
  while ((m = re.exec(before))) last = m.index;
  if (last < 0) return null;
  const clause = before.slice(last).trim();
  return clause.includes(";") ? null : clause;
}

/** 具名列表里是否有非 type 的运行时说明符（`{ type A, B as C }`） */
function hasValueSpecifier(list: string): boolean {
  return list.split(",").some((raw) => {
    const part = raw.trim();
    return part.length > 0 && !/^type\s/.test(part);
  });
}

/**
 * 从模块源码中收集对 @weui-skill/svelte 的运行时组件引用名：
 *  - 主入口具名 import / export：`import { Button, type ButtonProps as P, Popconfirm as C } from "@weui-skill/svelte"`
 *  - 逐组件子路径 import / export：`import Button from "@weui-skill/svelte/Button"`
 *    / `export { default as B } from "@weui-skill/svelte/Button"`
 * `import type` / `export type` 与纯 type 说明符不产生运行时组件，跳过。
 */
function collectComponentNames(code: string): Set<string> {
  const names = new Set<string>();
  const fromRe = /\bfrom\s+["']([^"']+)["']/g;
  for (const m of code.matchAll(fromRe)) {
    const spec = m[1] ?? "";
    if (spec !== PKG && !spec.startsWith(`${PKG}/`)) continue;
    const clause = statementClause(code, m.index ?? 0);
    if (!clause || /^(?:import|export)\s+type\b/.test(clause)) continue;
    const braces = /\{([\s\S]*)\}\s*$/.exec(clause);

    if (spec !== PKG) {
      // 子路径：@weui-skill/svelte/<Name>（多段路径如 /styles/Button.css 不是组件入口）
      const name = spec.slice(PKG.length + 1);
      if (!/^[A-Za-z_$][\w$]*$/.test(name)) continue;
      if (braces && !hasValueSpecifier(braces[1] ?? "")) continue;
      names.add(name);
      continue;
    }

    // 主入口只认具名列表：默认 / 命名空间导入不指向具体组件
    if (!braces) continue;
    for (const raw of (braces[1] ?? "").split(",")) {
      const part = raw.trim();
      if (!part || /^type\s/.test(part)) continue;
      const name = (part.split(/\s+as\s+/)[0] ?? "").trim();
      if (/^[A-Za-z_$][\w$]*$/.test(name)) names.add(name);
    }
  }
  return names;
}

const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** sourcemap mappings 的 base64 VLQ 编码 */
function vlq(value: number): string {
  let v = value < 0 ? ((-value << 1) | 1) : value << 1;
  let out = "";
  do {
    let digit = v & 31;
    v >>>= 5;
    if (v > 0) digit |= 32;
    out += BASE64[digit];
  } while (v > 0);
  return out;
}

/**
 * 在代码头部插入若干行 import，并生成逐列对应的 sourcemap（与上游 map 的合并仍由 Vite 负责）：
 * 注入行没有原始位置；原文每个字符 (行, 列) 映射到生成结果偏移 offset 行的同列。
 * 不能只标行首——合并时要按列对齐上游 map（Svelte 编译器、esbuild 的映射常不在列 0），
 * 只标行首会让这些映射整段丢失。
 */
function prependLines(code: string, inserted: string, id: string) {
  const offset = inserted.split("\n").length;
  const lines = code.split("\n");
  const chunks: string[] = new Array(offset).fill("");
  let prevLine = 0;
  let prevCol = 0;
  for (let li = 0; li < lines.length; li++) {
    const len = lines[li]?.length ?? 0;
    if (len === 0) {
      chunks.push("");
      continue;
    }
    // 行首段：生成列 0、源索引 +0、原行号跳到 li、原列号回到 0；
    // 其余每列：生成列与原列都 +1（"C"），源索引与原行号不变（"A"、"A"）→ ",CAAC"
    const first = vlq(0) + vlq(0) + vlq(li - prevLine) + vlq(-prevCol);
    chunks.push(first + ",CAAC".repeat(len - 1));
    prevLine = li;
    prevCol = len - 1;
  }
  return {
    code: `${inserted}\n${code}`,
    map: {
      version: 3 as const,
      sources: [id],
      sourcesContent: [code],
      names: [],
      mappings: chunks.join(";"),
    },
  };
}

/**
 * Vite 插件：按需引入时自动补上组件样式。
 *
 * 对主入口的具名引入
 *   `import { Button, Popconfirm as P, type ButtonProps } from "@weui-skill/svelte"`
 * 与逐组件子路径的默认引入 / 再导出
 *   `import Button from "@weui-skill/svelte/Button"`
 * 都会注入对应的 `@weui-skill/svelte/styles/<导出名>.css`（base + 依赖链闭包）；
 * 主题文件（`themes/<风格>.css`）是全局 token，仍需在应用入口引入一次。
 *
 * 样式是否存在交给 Vite 解析器判断（`styles/<Name>.css` 只为导出组件生成），
 * 因此 `applyTheme` 等非组件导出不会被误注入。
 *
 * 注意：`.svelte` 文件在 Vite 里由 @sveltejs/vite-plugin-svelte 编译成 JS，
 * 所以本插件必须 `enforce: "post"`，在编译产物（仍是 ESM import）上补样式 import。
 */
export function weuiSvelteStyles(): Plugin {
  return {
    name: "weui-svelte-styles",
    enforce: "post",
    async transform(code, id) {
      if (!isSourceModule(id)) return null;
      if (!code.includes(PKG)) return null;

      const specs = new Set<string>();
      for (const name of collectComponentNames(code)) {
        const spec = `${PKG}/styles/${name}.css`;
        if (specs.has(spec)) continue;
        const resolved = await this.resolve(spec, id);
        if (resolved) specs.add(spec);
      }

      if (specs.size === 0) return null;
      const injected = [...specs].map((s) => `import ${JSON.stringify(s)};`).join("\n");
      return prependLines(code, injected, id);
    },
  };
}
