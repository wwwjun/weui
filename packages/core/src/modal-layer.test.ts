import { afterEach, describe, expect, it, vi } from "vitest";
import { openModalLayer, type ModalLayerHandle } from "./modal-layer";

function makePanel(label: string) {
  const panel = document.createElement("div");
  panel.tabIndex = -1;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", label);
  panel.innerHTML = '<button>取消</button><input aria-label="名称" />';
  document.body.append(panel);
  return panel;
}

const handles: ModalLayerHandle[] = [];
function open(panel: HTMLElement, options: Parameters<typeof openModalLayer>[1]) {
  const handle = openModalLayer(panel, options);
  // 与组件用法一致：面板 keydown 交给 handle.handleKeyDown（内层优先、仅栈顶层响应）
  panel.addEventListener("keydown", (event) => handle.handleKeyDown(event));
  handles.push(handle);
  return handle;
}

afterEach(() => {
  while (handles.length) handles.pop()!.dispose();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
});

describe("openModalLayer 单层", () => {
  it("打开即锁滚动、焦点进入面板并锁定；Esc 关闭后释放滚动", () => {
    const panel = makePanel("单层");
    const onClose = vi.fn();
    open(panel, { onClose });

    expect(document.body.style.overflow).toBe("hidden");
    expect(document.activeElement).toBe(panel.querySelector("button"));

    // Tab 越过最后一个元素时回到第一个
    const buttons = panel.querySelectorAll("button");
    const input = panel.querySelector("input")!;
    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(buttons[0]);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    expect(onClose).toHaveBeenCalledWith("escape");
    expect(onClose).toHaveBeenCalledTimes(1);

    handles.pop()!.dispose();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("openModalLayer 多层栈", () => {
  it("仅最上层持有焦点陷阱与 Esc；全部关闭才恢复滚动", () => {
    const outer = makePanel("外层");
    const inner = makePanel("内层");
    const outerClose = vi.fn();
    const innerClose = vi.fn();

    const outerHandle = open(outer, { onClose: outerClose });
    expect(outer.contains(document.activeElement)).toBe(true);

    const innerHandle = open(inner, { onClose: innerClose });
    expect(inner.contains(document.activeElement)).toBe(true);

    // 焦点移到两层之外：被最上层拉回，下层挂起不抢焦点
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    expect(inner.contains(document.activeElement)).toBe(true);

    // 面板内按 Esc：只由最上层响应，且阻断冒泡
    inner.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    expect(innerClose).toHaveBeenCalledTimes(1);
    expect(outerClose).not.toHaveBeenCalled();

    // 再按 Esc（document 路径）：仍只有最上层
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    expect(innerClose).toHaveBeenCalledTimes(2);
    expect(outerClose).not.toHaveBeenCalled();

    // 关闭内层：滚动仍锁定；焦点回到外层；Tab 陷阱恢复生效
    innerHandle.dispose();
    expect(document.body.style.overflow).toBe("hidden");
    expect(outer.contains(document.activeElement)).toBe(true);
    const outerButtons = outer.querySelectorAll("button");
    outerButtons[outerButtons.length - 1]!.focus();
    outerButtons[outerButtons.length - 1]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(outerButtons[0]);

    // 关闭外层（内层已释放在先）：滚动恢复
    outerHandle.dispose();
    expect(document.body.style.overflow).toBe("");
    outside.remove();
  });

  it("dispose 幂等；重复调用不会重复释放滚动锁计数", () => {
    const panel = makePanel("幂等");
    const handle = open(panel, { onClose: vi.fn() });
    handle.dispose();
    handle.dispose();
    expect(document.body.style.overflow).toBe("");

    // 再开一层仍正常工作（计数未被打到负数）
    const another = makePanel("另一层");
    open(another, { onClose: vi.fn() });
    expect(document.body.style.overflow).toBe("hidden");
  });
});
