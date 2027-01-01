import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Title from "./Title.vue";
import Text from "./Text.vue";
import Paragraph from "./Paragraph.vue";
import Code from "./Code.vue";
import Mark from "./Mark.vue";
import CopyButton from "./CopyButton.vue";

describe("Title", () => {
  it("默认 level 1 渲染 h1；level 2 渲染 h2", () => {
    const { unmount } = render(Title, { slots: { default: "标题" } });
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("ax-title", "ax-title--1");
    unmount();
    render(Title, { props: { level: 2 }, slots: { default: "标题" } });
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("ax-title--2");
  });

  it("ellipsis 修饰类", () => {
    render(Title, { props: { ellipsis: true }, slots: { default: "标题" } });
    expect(screen.getByRole("heading")).toHaveClass("ax-typography--ellipsis");
  });
});

describe("Text", () => {
  it("默认 md 档、正文色，无修饰类", () => {
    render(Text, { slots: { default: "正文" } });
    const el = screen.getByText("正文");
    expect(el).toHaveClass("ax-text");
    expect(el.className).not.toContain("ax-text--");
  });

  it("字号与语义色只偏离默认值时才挂修饰类", () => {
    render(Text, { props: { size: "xs", type: "muted" }, slots: { default: "次要" } });
    expect(screen.getByText("次要")).toHaveClass("ax-text--xs", "ax-typography--muted");
  });

  it("strong / underline / delete / mark 修饰", () => {
    render(Text, {
      props: { strong: true, underline: true, delete: true, mark: true },
      slots: { default: "强调" },
    });
    expect(screen.getByText("强调")).toHaveClass(
      "ax-typography--strong",
      "ax-typography--underline",
      "ax-typography--delete",
      "ax-typography--mark",
    );
  });

  it("code 时内容包在行内 code 里", () => {
    render(Text, { props: { code: true }, slots: { default: "npm run" } });
    expect(screen.getByText("npm run").closest("code")).toHaveClass("ax-typography__code");
  });

  it("copyable=true：字符串插槽成为缺省复制源", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(Text, { props: { copyable: true }, slots: { default: "要复制的文字" } });
    await userEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("要复制的文字");
    expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
  });

  it("copyable={text}：指定复制内容", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(Text, { props: { copyable: { text: "指定内容" } }, slots: { default: "显示文字" } });
    await userEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("指定内容");
  });

  it("复制失败时保持原状，不假装复制成功", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.assign(navigator, { clipboard: { writeText } });
    render(Text, { props: { copyable: true }, slots: { default: "文字" } });
    await userEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(screen.getByRole("button", { name: "复制" })).toBeInTheDocument();
  });
});

describe("Paragraph", () => {
  it("p 元素、默认 sm（正文 14）", () => {
    render(Paragraph, { slots: { default: "段落内容" } });
    const p = screen.getByText("段落内容").closest("p")!;
    expect(p).toHaveClass("ax-paragraph");
    expect(p.className).not.toContain("ax-paragraph--");
  });

  it("size / ellipsis 修饰", () => {
    render(Paragraph, { props: { size: "md", ellipsis: true }, slots: { default: "段落" } });
    expect(screen.getByText("段落").closest("p")).toHaveClass("ax-paragraph--md", "ax-typography--ellipsis");
  });
});

describe("Code / Mark / CopyButton", () => {
  it("Code 渲染行内 code", () => {
    render(Code, { slots: { default: "const x = 1" } });
    expect(screen.getByText("const x = 1").tagName).toBe("CODE");
  });

  it("Mark 渲染 mark 元素", () => {
    render(Mark, { slots: { default: "标记" } });
    expect(screen.getByText("标记").tagName).toBe("MARK");
  });

  it("CopyButton：复制成功反馈 2 秒后复原", async () => {
    vi.useFakeTimers();
    try {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, { clipboard: { writeText } });
      render(CopyButton, { props: { text: "内容" } });
      // fake timers 与 userEvent 不兼容（会挂起），同步事件用 fireEvent
      fireEvent.click(screen.getByRole("button"));
      await vi.advanceTimersByTimeAsync(0);
      expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
      await vi.advanceTimersByTimeAsync(2000);
      expect(screen.getByRole("button", { name: "复制" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
