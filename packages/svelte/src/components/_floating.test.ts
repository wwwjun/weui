import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FloatingHarness from "./_floating.test.harness.svelte";
import NestedHarness from "./_floating.test.nested.svelte";
import PortalHarness from "./_portal.test.harness.svelte";
import ModalHarness from "./_modal.test.harness.svelte";

describe("Floating", () => {
  it("关闭时不渲染；打开后面板挂到 body，定位完成后隐藏标记移除", async () => {
    const user = userEvent.setup();
    const { container } = render(FloatingHarness);
    expect(document.querySelector("[role=listbox]")).toBeNull();

    await user.click(screen.getByRole("button", { name: "触发器" }));
    const panel = screen.getByRole("listbox");
    // 渲染在组件树之外（body 末尾），避免被父级的 overflow 裁剪
    expect(container).not.toContainElement(panel);
    expect(panel).toHaveClass("ax-floating", "ax-floating--dropdown");
    // jsdom 里量不到尺寸，定位结果为零；此处只确认隐藏标记已移除
    expect(panel).not.toHaveClass("ax-floating--hidden");
    expect(screen.getByRole("button", { name: "触发器" })).toHaveAttribute("aria-expanded", "true");
  });

  it("面板内按 Esc：关闭并把焦点还给触发器", async () => {
    const user = userEvent.setup();
    render(FloatingHarness, { props: { initialFocus: "first" } });
    await user.click(screen.getByRole("button", { name: "触发器" }));
    expect(screen.getByRole("button", { name: "选项一" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("escape");
    expect(screen.getByRole("button", { name: "触发器" })).toHaveFocus();
  });

  it("焦点留在触发器时按 Esc 也能关闭", async () => {
    const user = userEvent.setup();
    render(FloatingHarness);
    await user.click(screen.getByRole("button", { name: "触发器" }));
    screen.getByRole("button", { name: "触发器" }).focus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("escape");
  });

  it("点击面板内部不关闭；点击外部关闭", async () => {
    const user = userEvent.setup();
    render(FloatingHarness);
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "选项一" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("outside");
  });

  it("点击外部时用户已把焦点移走，不抢回焦点", async () => {
    const user = userEvent.setup();
    render(FloatingHarness);
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.getByRole("button", { name: "触发器" })).not.toHaveFocus();
  });

  it("closeOnOutside=false 时点击外部不关闭", async () => {
    const user = userEvent.setup();
    render(FloatingHarness, { props: { closeOnOutside: false } });
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("initialFocus=panel 时面板自身获得焦点（tabIndex=-1）", async () => {
    const user = userEvent.setup();
    render(FloatingHarness, { props: { initialFocus: "panel" } });
    await user.click(screen.getByRole("button", { name: "触发器" }));
    expect(screen.getByRole("listbox")).toHaveFocus();
  });

  it("嵌套浮层：点击内层不算外层的外部；Esc 只关最内层", async () => {
    const user = userEvent.setup();
    render(NestedHarness);
    const outer = screen.getByRole("dialog", { name: "外层" });
    await user.click(within(outer).getByRole("button", { name: "打开内层" }));
    const inner = screen.getByRole("dialog", { name: "内层" });
    expect(inner).toBeInTheDocument();

    // 点击内层浮层的按钮：外层不应关闭
    await user.click(within(inner).getByRole("button", { name: "内层按钮" }));
    expect(screen.getByTestId("outer-close")).toHaveTextContent("0");

    within(inner).getByRole("button", { name: "内层按钮" }).focus();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("inner-close")).toHaveTextContent("1");
    expect(screen.getByTestId("outer-close")).toHaveTextContent("0");
  });
});

describe("Portal", () => {
  it("内容渲染到 body 末尾", () => {
    const { container } = render(PortalHarness);
    expect(container).not.toContainElement(screen.getByTestId("in-portal"));
    expect(document.body).toContainElement(screen.getByTestId("in-portal"));
  });
});

describe("useModalLayer", () => {
  it("打开即锁定页面滚动、焦点进入面板并锁定在内；Esc 关闭后恢复", async () => {
    const user = userEvent.setup();
    const onclose = vi.fn();
    const { unmount } = render(ModalHarness, { props: { onclose } });
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus();

    // Tab 越过最后一个元素时回到第一个
    await user.tab();
    expect(screen.getByRole("textbox", { name: "名称" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(onclose).toHaveBeenCalledTimes(1);
    expect(onclose).toHaveBeenCalledWith("escape");

    unmount();
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("多层同时打开：仅最上层持有焦点陷阱与 Esc，全部关闭才恢复滚动", async () => {
    const user = userEvent.setup();
    const outerClose = vi.fn();
    const innerClose = vi.fn();
    const outer = render(ModalHarness, { props: { onclose: outerClose } });
    await new Promise((r) => setTimeout(r, 0));
    const inner = render(ModalHarness, { props: { onclose: innerClose } });
    await new Promise((r) => setTimeout(r, 0));

    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    const outerDialog = dialogs[0]!;
    const innerDialog = dialogs[1]!;
    // 焦点落在最上层（内层）面板内
    expect(innerDialog).toContainElement(document.activeElement as HTMLElement);

    // 焦点移到两层之外：被最上层拉回，下层挂起不抢焦点（否则两层互相 focus 会死循环）
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    expect(innerDialog).toContainElement(document.activeElement as HTMLElement);

    // Esc 只关闭最上层
    await user.keyboard("{Escape}");
    expect(innerClose).toHaveBeenCalledTimes(1);
    expect(outerClose).not.toHaveBeenCalled();

    // 关闭内层后：焦点恢复在外层内，Tab 陷阱继续生效，滚动仍锁定
    inner.unmount();
    expect(document.body.style.overflow).toBe("hidden");
    expect(outerDialog).toContainElement(document.activeElement as HTMLElement);
    await user.tab();
    await user.tab();
    expect(outerDialog).toContainElement(document.activeElement as HTMLElement);

    // 全部关闭后恢复滚动
    outer.unmount();
    expect(document.body.style.overflow).toBe("");
    outside.remove();
  });
});
