// @vitest-environment node
import { createServer } from "vite";
import { describe, expect, it } from "vitest";
import { weuiSvelteStyles } from "./vite";

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** 解码 sourcemap mappings（仅测试用，校验生成列的绝对位置） */
function decodeMappings(mappings: string) {
  let src = 0, line = 0, col = 0;
  return mappings.split(";").map((row) => {
    let genCol = 0;
    if (!row) return [];
    return row.split(",").map((seg) => {
      const vals: number[] = [];
      let value = 0, shift = 0;
      for (const ch of seg) {
        const digit = B64.indexOf(ch);
        value += (digit & 31) << shift;
        if (digit & 32) { shift += 5; continue; }
        vals.push(value & 1 ? -(value >> 1) : value >> 1);
        value = 0; shift = 0;
      }
      genCol += vals[0]!; src += vals[1]!; line += vals[2]!; col += vals[3]!;
      return { genCol, src, line, col };
    });
  });
}

type TransformOut = {
  code: string;
  map: { version: number; sources: string[]; sourcesContent: string[]; names: string[]; mappings: string };
};

/** 用假的 this.resolve 模拟 Vite 解析器：只承认 Button/Table 的按需样式子路径 */
function runTransform(code: string, id = "/app/src/App.svelte") {
  const plugin = weuiSvelteStyles();
  const ctx = {
    resolve: async (spec: string) => (/\/styles\/(Button|Table)\.css$/.test(spec) ? { id: spec } : null),
  };
  return (plugin.transform as (this: typeof ctx, code: string, id: string) => unknown).call(ctx, code, id);
}

describe("weuiSvelteStyles 插件", () => {
  it("主入口具名引入按组件注入样式，忽略非组件导出与类型说明符", async () => {
    const source = `import { Button, type ButtonProps, Table as T, applyTheme } from "@weui-skill/svelte";\nconsole.log(Button, T, applyTheme);`;
    const out = (await runTransform(source)) as TransformOut;
    expect(out.code).toContain(`import "@weui-skill/svelte/styles/Button.css";`);
    expect(out.code).toContain(`import "@weui-skill/svelte/styles/Table.css";`);
    expect(out.code).not.toContain("styles/applyTheme.css");
    expect(out.code).not.toContain("styles/ButtonProps.css");
    expect(out.code.endsWith(`\n${source}`)).toBe(true);
  });

  it("逐组件子路径的默认引入同样补样式", async () => {
    const out = (await runTransform(`import Button from "@weui-skill/svelte/Button";`)) as TransformOut;
    expect(out.code).toContain(`import "@weui-skill/svelte/styles/Button.css";`);
    expect(out.code.endsWith(`\nimport Button from "@weui-skill/svelte/Button";`)).toBe(true);
  });

  it("import type、非组件导出、依赖模块、样式子请求与无关代码都原样返回 null", async () => {
    expect(await runTransform(`import type { Button } from "@weui-skill/svelte";`)).toBeNull();
    expect(await runTransform(`import type Button from "@weui-skill/svelte/Button";`)).toBeNull();
    expect(await runTransform(`import Button from "@weui-skill/svelte/Button";`, "/app/node_modules/x/App.ts")).toBeNull();
    expect(await runTransform(`import Button from "@weui-skill/svelte/Button";`, "/app/src/Button.svelte?svelte&type=style&lang.css")).toBeNull();
    expect(await runTransform(`const x = 1;`)).toBeNull();
  });

  it("同一组件多次出现只注入一条", async () => {
    const out = (await runTransform(
      `import { Button } from "@weui-skill/svelte";\nimport Button2 from "@weui-skill/svelte/Button";`,
    )) as TransformOut;
    expect(out.code.match(/styles\/Button\.css/g)).toHaveLength(1);
  });

  it("注入 import 行时给出逐列对应的 sourcemap 偏移", async () => {
    const source = `import { Button } from "@weui-skill/svelte";\nimport Table from "@weui-skill/svelte/Table";\nconsole.log(Button, Table);\n`;
    const out = (await runTransform(source)) as TransformOut;
    expect(out.map.version).toBe(3);
    expect(out.map.sources).toEqual(["/app/src/App.svelte"]);
    expect(out.map.sourcesContent).toEqual([source]);

    const decoded = decodeMappings(out.map.mappings);
    // 生成结果 = 2 行注入 + 原文；注入行没有映射，原文每个字符映射回同列（生成行号 = 原行号 + 2）
    expect(decoded).toHaveLength(out.code.split("\n").length);
    expect(decoded.slice(0, 2)).toEqual([[], []]);
    source.split("\n").forEach((text, i) => {
      const segs = decoded[i + 2]!;
      if (!text) {
        expect(segs).toEqual([]);
        return;
      }
      expect(segs[0]).toEqual({ genCol: 0, src: 0, line: i, col: 0 });
      const last = segs[segs.length - 1]!;
      expect(last).toEqual({ genCol: text.length - 1, src: 0, line: i, col: text.length - 1 });
    });

    // 只注入 1 行时，行偏移相应变为 +1（换一个注入行数验证不是写死的常量）
    const one = (await runTransform(`import Table from "@weui-skill/svelte/Table";\nconsole.log(Table);\n`)) as TransformOut;
    const decodedOne = decodeMappings(one.map.mappings);
    expect(decodedOne[0]).toEqual([]);
    expect(decodedOne[1]![0]).toEqual({ genCol: 0, src: 0, line: 0, col: 0 });
  });

  it("再导出子路径、跨行具名引入都能识别；纯 type 具名子路径不注入", async () => {
    const reexport = (await runTransform(`export { default as B } from "@weui-skill/svelte/Button";`)) as TransformOut;
    expect(reexport.code).toBe(
      `import "@weui-skill/svelte/styles/Button.css";\nexport { default as B } from "@weui-skill/svelte/Button";`,
    );

    const multiline = `import type { ButtonProps } from "@weui-skill/svelte";\nimport {\n  Button,\n  type TableProps,\n} from "@weui-skill/svelte";`;
    const out = (await runTransform(multiline)) as TransformOut;
    expect(out.code).toContain(`import "@weui-skill/svelte/styles/Button.css";`);
    expect(out.code).not.toContain("Table.css");

    expect(await runTransform(`import type { ButtonProps } from "@weui-skill/svelte/Button";`)).toBeNull();
    expect(await runTransform(`import { type ButtonProps } from "@weui-skill/svelte/Button";`)).toBeNull();
  });

  it("经真实 Vite 管线合并后不丢上游映射（防注入 import 造成映射丢失）", async () => {
    const ID = "/virtual/App.svelte";
    // 上游产物的映射故意不在列 0：render 行的 Button 只从第 7 列起有映射。
    // 若插件只给行首映射，合并时会把这些列映射丢光（回归保护）。
    const prevCode = `import { Button } from "@weui-skill/svelte";\nrender(Button);\n`;
    const prevMap = {
      version: 3,
      sources: ["original.tsx"],
      sourcesContent: [`import { Button } from "@weui-skill/svelte";\nrender(Button);\n`],
      names: [],
      mappings: "AAAA;OACO",
    };
    const server = await createServer({
      configFile: false,
      root: process.cwd(),
      logLevel: "silent",
      appType: "custom",
      server: { middlewareMode: true },
      plugins: [
        {
          name: "fake-upstream-compiler",
          enforce: "pre",
          resolveId(id) {
            if (id === ID) return ID;
            if (id === "@weui-skill/svelte") return "\0vm:entry";
            if (/^@weui-skill\/svelte\/styles\/[^/]+\.css$/.test(id)) return `\0vm:${id}`;
            return null;
          },
          load(id) {
            if (id === ID) return prevCode;
            if (id === "\0vm:entry") return "export const Button = () => null;";
            if (id.startsWith("\0vm:")) return "";
            return null;
          },
          transform(_code, id) {
            if (id !== ID) return null;
            return { code: prevCode, map: prevMap };
          },
        },
        weuiSvelteStyles(),
      ],
    });
    try {
      const res = await server.transformRequest(ID);
      expect(res?.code).toContain("render(Button)");
      const map = res?.map as TransformOut["map"] | undefined;
      expect(map?.sources).toEqual(["original.tsx"]);
      const lines = res!.code.split("\n");
      const renderLine = lines.findIndex((l) => l.includes("render(Button)"));
      const buttonCol = lines[renderLine]!.indexOf("Button");
      const decoded = decodeMappings(map!.mappings);
      const seg = decoded[renderLine]?.find((s) => s.genCol === buttonCol);
      expect(seg).toEqual({ genCol: buttonCol, src: 0, line: 1, col: 7 });
    } finally {
      await server.close();
    }
  });
});
