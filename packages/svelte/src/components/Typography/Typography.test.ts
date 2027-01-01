import { render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Harness from "./Typography.test.harness.svelte";

describe("Title", () => {
  it.each([1, 2, 3, 4] as const)("渲染 h%d 标签并带对应级次类", (level) => {
    render(Harness, { props: { mode: "title", level, text: "宋人雅集" } });
    const el = screen.getByText("宋人雅集");
    expect(el.tagName.toLowerCase()).toBe(`h${level}`);
    expect(el).toHaveClass("ax-title", `ax-title--${level}`);
  });

  it("默认 level 1；ellipsis 时加单行截断类", () => {
    render(Harness, { props: { mode: "title", ellipsis: true, text: "长标题会被截断" } });
    const el = screen.getByText("长标题会被截断");
    expect(el.tagName.toLowerCase()).toBe("h1");
    expect(el).toHaveClass("ax-typography--ellipsis");
  });
});

describe("Text", () => {
  it("字号默认 md 不加修饰类，xs / sm 加对应类", () => {
    render(Harness, { props: { mode: "text", text: "默认" } });
    const d = screen.getByText("默认");
    expect(d).toHaveClass("ax-text");
    expect(d).not.toHaveClass("ax-text--md");

    render(Harness, { props: { mode: "text", text: "小字", size: "xs" } });
    expect(screen.getByText("小字")).toHaveClass("ax-text--xs");
    render(Harness, { props: { mode: "text", text: "说明", size: "sm" } });
    expect(screen.getByText("说明")).toHaveClass("ax-text--sm");
  });

  it.each([
    ["muted", "ax-typography--muted"],
    ["warning", "ax-typography--warning"],
    ["danger", "ax-typography--danger"],
    ["success", "ax-typography--success"],
  ] as const)("语义色 %s 映射到对应类", (type, cls) => {
    render(Harness, { props: { mode: "text", type, text: "警示文字" } });
    expect(screen.getByText("警示文字")).toHaveClass(cls);
  });

  it("strong / underline / delete / mark 组合映射到修饰类", () => {
    render(Harness, {
      props: { mode: "text", text: "组合", strong: true, underline: true, del: true, markFlag: true },
    });
    const el = screen.getByText("组合");
    expect(el).toHaveClass(
      "ax-typography--strong",
      "ax-typography--underline",
      "ax-typography--delete",
      "ax-typography--mark",
    );
  });

  it("code 时渲染行内 code 元素", () => {
    render(Harness, { props: { mode: "text", text: "npm run dev", codeFlag: true } });
    const code = screen.getByText("npm run dev");
    expect(code.tagName.toLowerCase()).toBe("code");
    expect(code).toHaveClass("ax-typography__code");
  });
});

describe("Text 复制按钮", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("copyable 时渲染复制按钮，点击写剪贴板并反馈「已复制」", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(Harness, { props: { mode: "text", text: "溪山行旅", copyable: true } });
    const btn = screen.getByRole("button", { name: "复制" });
    await userEvent.click(btn);
    expect(writeText).toHaveBeenCalledWith("溪山行旅");
    expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
  });

  it("copyable={{ text }} 时复制指定内容而非 children", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(Harness, {
      props: { mode: "text", text: "安装命令", copyable: { text: "npm install @weui-skill/svelte" } },
    });
    await userEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("npm install @weui-skill/svelte");
  });

  it("连点复制时重置反馈计时：2 秒内第二次点击后仍显示「已复制」", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    // 先在真实时钟下渲染（复制按钮依赖挂载后的文本提取），再切 fake timers 只管反馈计时
    render(Harness, { props: { mode: "text", text: "溪山行旅", copyable: true } });
    const btn = screen.getByRole("button", { name: "复制" });
    vi.useFakeTimers();
    try {
      // 第一次点击：显示「已复制」，计时 2s
      btn.click();
      await tick();
      expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
      // 1.5s 后再点：旧计时器应被重置，再过 0.6s（距首次点击 2.1s）仍是「已复制」
      vi.advanceTimersByTime(1500);
      btn.click();
      await tick();
      vi.advanceTimersByTime(600);
      expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
      // 距第二次点击 2s 后回落
      vi.advanceTimersByTime(1500);
      await tick();
      expect(screen.getByRole("button", { name: "复制" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Paragraph", () => {
  it("渲染 p 元素，默认 sm 不加修饰类，可切 xs / md", () => {
    render(Harness, { props: { mode: "paragraph", text: "正文" } });
    const p = screen.getByText("正文");
    expect(p.tagName.toLowerCase()).toBe("p");
    expect(p).toHaveClass("ax-paragraph");
    expect(p).not.toHaveClass("ax-paragraph--sm");

    render(Harness, { props: { mode: "paragraph", text: "辅助", size: "xs" } });
    expect(screen.getByText("辅助")).toHaveClass("ax-paragraph--xs");
    render(Harness, { props: { mode: "paragraph", text: "大正文", size: "md" } });
    expect(screen.getByText("大正文")).toHaveClass("ax-paragraph--md");
  });

  it("ellipsis 时加单行截断类", () => {
    render(Harness, { props: { mode: "paragraph", ellipsis: true, text: "一行省略" } });
    expect(screen.getByText("一行省略")).toHaveClass("ax-typography--ellipsis");
  });

  it("copyable 时复制段落文本", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(Harness, { props: { mode: "paragraph", text: "可复制的段落", copyable: true } });
    await userEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("可复制的段落");
  });
});

describe("Code / Mark", () => {
  it("Code 渲染行内 code 元素", () => {
    render(Harness, { props: { mode: "code", text: "token" } });
    const el = screen.getByText("token");
    expect(el.tagName.toLowerCase()).toBe("code");
    expect(el).toHaveClass("ax-typography__code");
  });

  it("Mark 渲染 mark 元素并带标记类", () => {
    render(Harness, { props: { mode: "mark", text: "标记" } });
    const el = screen.getByText("标记");
    expect(el.tagName.toLowerCase()).toBe("mark");
    expect(el).toHaveClass("ax-typography--mark");
  });
});
