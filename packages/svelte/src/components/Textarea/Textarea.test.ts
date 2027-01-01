import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Textarea.test.harness.svelte";

describe("Textarea", () => {
  it("默认最小 3 行，可纵向拉伸", () => {
    render(Harness, { props: { ariaLabel: "留言" } });
    expect(screen.getByLabelText("留言")).toHaveAttribute("rows", "3");
  });

  it("label 关联与错误态", () => {
    render(Harness, { props: { label: "留言", error: "最多 200 字" } });
    const textarea = screen.getByLabelText("留言");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById(textarea.getAttribute("aria-describedby")!)).toHaveTextContent("最多 200 字");
  });

  it("计数超限转错误态", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { label: "留言", showCount: true, maxLength: 10 } });
    const textarea = screen.getByLabelText("留言");
    await user.type(textarea, "一二三四五六七八九十一");
    expect(document.querySelector(".ax-field__count")).toHaveTextContent("11 / 10");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
  });

  it("受控输入触发 onchange", async () => {
    const user = userEvent.setup();
    const onchange = vi.fn();
    render(Harness, { props: { ariaLabel: "留言", value: "a", onchange } });
    await user.type(screen.getByLabelText("留言"), "b");
    expect(onchange).toHaveBeenCalled();
  });
});
