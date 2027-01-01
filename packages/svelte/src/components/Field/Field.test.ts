import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Harness from "./Field.test.harness.svelte";

describe("Field", () => {
  it("标签关联：label for 等于控件 id，点击标签聚焦对应控件", async () => {
    render(Harness);
    const label = document.querySelector("label.ax-field__label")!;
    expect(label).toHaveAttribute("for", "f-name");
    expect(screen.getByLabelText("用户名", { exact: false })).toBe(document.getElementById("f-name"));
    await userEvent.click(label);
    expect(document.getElementById("f-name")).toHaveFocus();
    expect(label.querySelector(".ax-field__required")).toHaveAttribute("aria-hidden", "true");
  });

  it("error：错误文案可见带 danger 类，文案节点 id 即 ids.errorId", () => {
    render(Harness, { props: { error: "用户名不能为空" } });
    const message = screen.getByText("用户名不能为空");
    expect(message).toHaveClass("ax-field__message--error");
    expect(message).toHaveAttribute("id", document.querySelector("[data-error-id]")!.getAttribute("data-error-id"));
  });

  it("error 与 helperText 并传时 error 替换 helperText，不并存", async () => {
    const { unmount } = render(Harness, { props: { error: "不能为空", helperText: "最多 20 字" } });
    expect(screen.getByText("不能为空")).toBeInTheDocument();
    expect(screen.queryByText("最多 20 字")).toBeNull();
    unmount();
    render(Harness, { props: { helperText: "最多 20 字" } });
    expect(screen.getByText("最多 20 字")).toHaveClass("ax-field__message");
    expect(document.querySelector(".ax-field__message--error")).toBeNull();
  });

  it("count：超限转 is-over，计数 id 独立", () => {
    render(Harness, { props: { count: { value: 21, max: 20 } } });
    const count = document.querySelector(".ax-field__count")!;
    expect(count).toHaveTextContent("21 / 20");
    expect(count).toHaveClass("is-over");
    expect(count.id).toBeTruthy();
  });

  it("多实例隔离：两个实例的文案节点 id 互不相同，htmlFor 各自指向正确控件", async () => {
    const { unmount } = render(Harness);
    const first = document.querySelector(".ax-field__label")!.getAttribute("for");
    const firstMessageIds = [...document.querySelectorAll(".ax-field__message, .ax-field__count")].map((n) => n.id);
    unmount();
    const { unmount: unmount2 } = render(Harness, { props: { htmlFor: "f-other" } });
    const second = document.querySelector(".ax-field__label")!.getAttribute("for");
    const secondMessageIds = [...document.querySelectorAll(".ax-field__message, .ax-field__count")].map((n) => n.id);
    expect(first).toBe("f-name");
    expect(second).toBe("f-other");
    for (const id of secondMessageIds) expect(firstMessageIds).not.toContain(id);
    unmount2();
  });
});
