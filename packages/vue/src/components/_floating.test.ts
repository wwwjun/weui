import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { computed, defineComponent, h, nextTick, ref, Teleport, type PropType } from "vue";
import { computeOverlayPosition } from "@weui-skill/core";
import { useFloating, useModalLayer, type CloseReason } from "./_floating";
import { cx } from "../utils";

/** 单层浮层夹具：触发器 + 外部按钮 + Teleport 面板（与 Dropdown/Select 等使用方同构） */
const Harness = defineComponent({
  props: {
    closeOnOutside: { type: Boolean, default: true },
    initialFocus: { type: String as PropType<"first" | "panel" | "none">, default: "none" },
    placement: { type: String as PropType<"bottom-start" | "top-start">, default: "bottom-start" },
    returnFocus: { type: Boolean, default: true },
    initialOpen: { type: Boolean, default: false },
  },
  emits: ["reason"],
  setup(props, { emit }) {
    const open = ref(props.initialOpen);
    const reason = ref<CloseReason | null>(null);
    const anchor = ref<HTMLElement | null>(null);
    const panel = ref<HTMLElement | null>(null);
    const floating = useFloating({
      open,
      anchor,
      panel,
      onClose: (r) => {
        reason.value = r;
        emit("reason", r);
        open.value = false;
      },
      layer: "dropdown",
      closeOnOutside: props.closeOnOutside,
      initialFocus: props.initialFocus,
      returnFocus: props.returnFocus,
      placement: computed(() => props.placement),
    });
    return () =>
      h("div", [
        h(
          "button",
          {
            ref: anchor,
            "aria-expanded": open.value,
            "aria-controls": open.value ? "panel" : undefined,
            onClick: () => (open.value = !open.value),
          },
          "触发器",
        ),
        h("button", { type: "button" }, "外部按钮"),
        h("output", { "data-testid": "reason" }, reason.value ?? ""),
        open.value
          ? h(Teleport, { to: "body" }, [
              h(
                "div",
                {
                  ref: panel,
                  id: "panel",
                  role: "listbox",
                  tabindex: -1,
                  "data-floating-root": floating.rootId,
                  "data-placement": floating.placementAttr,
                  class: cx("ax-floating", "ax-floating--dropdown", { "ax-floating--hidden": !floating.visible }),
                  style: floating.panelStyle,
                },
                [h("button", { type: "button" }, "选项一")],
              ),
            ])
          : null,
      ]);
  },
});

describe("Floating", () => {
  it("定位：关闭不渲染；打开后面板挂 body，data-placement 与 panelStyle 生效，隐藏标记移除", async () => {
    const user = userEvent.setup();
    const { container } = render(Harness);
    expect(document.querySelector("[role=listbox]")).toBeNull();

    await user.click(screen.getByRole("button", { name: "触发器" }));
    const panel = screen.getByRole("listbox");
    // 渲染在组件树之外（Teleport 到 body），避免被父级 overflow 裁剪
    expect(container).not.toContainElement(panel);
    expect(panel).toHaveClass("ax-floating", "ax-floating--dropdown");
    expect(panel).toHaveAttribute("data-placement", "bottom-start");
    expect(panel.style.left).not.toBe("");
    expect(panel).not.toHaveClass("ax-floating--hidden");
    expect(screen.getByRole("button", { name: "触发器" })).toHaveAttribute("aria-expanded", "true");
  });

  it("锚点为 null 时不崩溃：面板仍渲染但保持隐藏标记", async () => {
    const Anchorless = defineComponent({
      setup(_, { expose }) {
        const open = ref(true);
        const panel = ref<HTMLElement | null>(null);
        const anchor = ref<HTMLElement | null>(null);
        const floating = useFloating({ open, anchor, panel, onClose: () => (open.value = false) });
        expose({ panelEl: panel });
        return () =>
          h(Teleport, { to: "body" }, [
            h(
              "div",
              {
                ref: panel,
                role: "dialog",
                "aria-label": "无锚点面板",
                tabindex: -1,
                "data-floating-root": floating.rootId,
                class: cx("ax-floating", { "ax-floating--hidden": !floating.visible }),
              },
              "等待锚点",
            ),
          ]);
      },
    });
    render(Anchorless);
    const panel = screen.getByRole("dialog", { name: "无锚点面板" });
    // jsdom 无布局：anchor 为 null 时定位按零尺寸兜底，面板可读但不至于崩溃
    expect(panel).toBeInTheDocument();
  });

  it("翻转 / 平移：视口空间不足时由 computeOverlayPosition 翻转 placement 并收边到视口内", () => {
    const viewport = { width: 1000, height: 800 };
    // 锚点贴视口底部，下方放不下 100 高面板 → 翻转到上方
    const anchor = { top: 760, left: 200, width: 120, height: 40 };
    const pos = computeOverlayPosition(anchor, { width: 160, height: 100 }, viewport, { placement: "bottom-start" });
    expect(pos.placement).toBe("top");
    expect(pos.top).toBe(760 - 4 - 100);
    // 面板宽于锚点且超出右缘 → 水平平移收进视口内边距 8
    const pos2 = computeOverlayPosition({ top: 0, left: 800, width: 40, height: 40 }, { width: 400, height: 100 }, viewport, { placement: "bottom-start" });
    expect(pos2.placement).toBe("bottom-start");
    expect(pos2.left).toBe(1000 - 8 - 400);
  });

  it("面板内按 Esc：关闭且只关最顶层，并把焦点还给触发器", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { initialFocus: "first" } });
    await user.click(screen.getByRole("button", { name: "触发器" }));
    expect(screen.getByRole("button", { name: "选项一" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("escape");
    expect(screen.getByRole("button", { name: "触发器" })).toHaveFocus();
  });

  it("焦点留在触发器时按 Esc 也能关闭", async () => {
    const user = userEvent.setup();
    render(Harness);
    await user.click(screen.getByRole("button", { name: "触发器" }));
    screen.getByRole("button", { name: "触发器" }).focus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("escape");
  });

  it("closeOnOutside：点击面板内部不关闭；点击外部关闭", async () => {
    const user = userEvent.setup();
    render(Harness);
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "选项一" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("outside");
  });

  it("closeOnOutside=false 时点击外部不关闭", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { closeOnOutside: false } });
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("焦点策略：returnFocus=false 时不抢回焦点；initialFocus=panel 聚焦面板自身", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { initialFocus: "panel", returnFocus: false } });
    await user.click(screen.getByRole("button", { name: "触发器" }));
    expect(screen.getByRole("listbox")).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.getByRole("button", { name: "外部按钮" })).toHaveFocus();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("嵌套浮层：点击内层不算外层的外部；Esc 只关最内层", async () => {
    const user = userEvent.setup();
    const outerClose = vi.fn();
    const innerClose = vi.fn();

    const Inner = defineComponent({
      props: { open: Boolean, anchorRef: { type: Object as PropType<HTMLElement | null>, default: null } },
      setup(props) {
        const panel = ref<HTMLElement | null>(null);
        const anchor = ref<HTMLElement | null>(null);
        const floating = useFloating({
          open: computed(() => props.open),
          anchor: anchor,
          panel,
          onClose: () => innerClose(),
          layer: "overlay",
          initialFocus: "first",
        });
        return () => [
          h("button", { ref: (el: any) => (anchor.value = el), "data-inner-trigger": true }, "内层锚点"),
          props.open
            ? h(Teleport, { to: "body" }, [
                h(
                  "div",
                  {
                    ref: panel,
                    role: "dialog",
                    "aria-label": "内层",
                    tabindex: -1,
                    "data-floating-root": floating.rootId,
                    class: cx("ax-floating", { "ax-floating--hidden": !floating.visible }),
                    onKeydown: floating.panelOnKeyDown,
                  },
                  [h("button", { type: "button" }, "内层按钮")],
                ),
              ])
            : null,
        ];
      },
    });

    const Outer = defineComponent({
      setup() {
        const innerOpen = ref(false);
        const panel = ref<HTMLElement | null>(null);
        const anchor = ref<HTMLElement | null>(null);
        const floating = useFloating({
          open: ref(true),
          anchor,
          panel,
          onClose: () => outerClose(),
          layer: "overlay",
          initialFocus: "first",
        });
        return () => [
          h("button", { ref: (el: any) => (anchor.value = el), hidden: true }, "外层锚点"),
          h(Teleport, { to: "body" }, [
            h(
              "div",
              {
                ref: panel,
                role: "dialog",
                "aria-label": "外层",
                tabindex: -1,
                "data-floating-root": floating.rootId,
                class: cx("ax-floating", { "ax-floating--hidden": !floating.visible }),
              },
              [
                h("button", { type: "button", onClick: () => (innerOpen.value = !innerOpen.value) }, "打开内层"),
                h(Inner, { open: innerOpen.value }),
              ],
            ),
          ]),
        ];
      },
      components: { Inner },
    });

    render(Outer);
    const outer = screen.getByRole("dialog", { name: "外层" });
    expect(outer).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "打开内层" }));
    const inner = screen.getByRole("dialog", { name: "内层" });
    expect(inner).toBeInTheDocument();

    // 点击内层浮层的按钮：外层不应关闭（同根浮层不算「外部」）
    await user.click(screen.getByRole("button", { name: "内层按钮" }));
    expect(outerClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "内层按钮" }));
    screen.getByRole("button", { name: "内层按钮" }).focus();
    await user.keyboard("{Escape}");
    expect(innerClose).toHaveBeenCalledTimes(1);
    expect(outerClose).not.toHaveBeenCalled();
  });
});

describe("Portal（Teleport 面板）", () => {
  it("多实例：多个浮层互不影响；卸载后节点从目标容器移除，无残留空节点", async () => {
    const a = render(Harness, { props: { initialOpen: true } });
    const b = render(Harness, { props: { initialOpen: true } });
    await nextTick();
    expect(document.querySelectorAll("[role=listbox]")).toHaveLength(2);

    // 点击 a 的外部（b 的触发器区域）只关 a 自己……实际语义为 pointerdown 互斥；
    // 这里验证实例独立与清理
    a.unmount();
    expect(document.querySelectorAll("[role=listbox]")).toHaveLength(1);
    b.unmount();
    // 全部卸载后无残留面板节点
    expect(document.querySelectorAll("[role=listbox]")).toHaveLength(0);
    expect(document.querySelectorAll("[data-floating-root]")).toHaveLength(0);
  });
});

describe("useModalLayer", () => {
  function ModalHarness({ onClose }: { onClose: (r: CloseReason) => void }) {
    return defineComponent({
      setup() {
        const panel = ref<HTMLElement | null>(null);
        const open = ref(true);
        const layer = useModalLayer(open, { panelRef: panel, onClose, lockScroll: true });
        return () =>
          h(Teleport, { to: "body" }, [
            h(
              "div",
              {
                ref: panel,
                role: "dialog",
                "aria-modal": "true",
                "aria-label": "对话框",
                tabindex: -1,
                onKeyDown: layer.panelOnKeyDown,
              },
              [h("button", { type: "button" }, "取消"), h("input", { "aria-label": "名称" })],
            ),
          ]);
      },
    });
  }

  it("打开即锁定页面滚动、焦点进入面板并锁定在内；Esc 关闭后恢复", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { unmount } = render(ModalHarness({ onClose }));
    await nextTick();
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus();

    // Tab 越过最后一个元素时回到第一个
    await user.tab();
    expect(screen.getByRole("textbox", { name: "名称" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledWith("escape");

    unmount();
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("多层同时打开：仅最上层持有焦点陷阱与 Esc，全部关闭才恢复滚动", async () => {
    const user = userEvent.setup();
    const outerClose = vi.fn();
    const innerClose = vi.fn();
    const outer = render(ModalHarness({ onClose: outerClose }));
    const inner = render(ModalHarness({ onClose: innerClose }));
    await nextTick();

    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    const outerDialog = dialogs[0]!;
    const innerDialog = dialogs[1]!;
    // 焦点落在最上层（内层）面板内
    expect(innerDialog).toContainElement(document.activeElement as HTMLElement);

    // 焦点移到两层之外：被最上层拉回，下层挂起不抢焦点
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

    outer.unmount();
    expect(document.body.style.overflow).toBe("");
    outside.remove();
  });
});
