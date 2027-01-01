<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { CloseReason, Placement } from "./_overlay";

  export type FloatingLayer = "dropdown" | "overlay" | "modal" | "toast" | "tooltip";
  export type { CloseReason };

  export interface FloatingProps extends Record<string, unknown> {
    /** 打开时才渲染 */
    open: boolean;
    /** 触发器元素（bind:this 传入） */
    anchor?: HTMLElement | null;
    onClose: (reason: CloseReason) => void;
    /** 首选位置，默认 bottom-start */
    placement?: Placement;
    /** 层级，只用语义层级 token，默认 overlay */
    layer?: FloatingLayer;
    /** 面板最小宽度与触发器等宽（下拉类） */
    matchWidth?: boolean;
    /** 打开后把焦点移入面板：first = 面板内第一个可聚焦元素，panel = 面板本身 */
    initialFocus?: "first" | "panel" | "none";
    closeOnEscape?: boolean;
    closeOnOutside?: boolean;
    /** 关闭后是否把焦点还给触发器；悬停型浮层（Tooltip）应关掉，避免 focus 又触发显示 */
    returnFocus?: boolean;
    id?: string;
    class?: string;
    style?: string;
    tabindex?: number;
    onkeydown?: (event: KeyboardEvent) => void;
    children?: Snippet;
  }

  interface Position {
    top: number;
    left: number;
    minWidth?: number;
    placement: Placement;
  }
</script>

<script lang="ts">
  /**
   * 浮层系统：所有锚点浮层（Dropdown / Select / Popover / Tooltip / DatePicker …）的公共实现。
   * 落实规范「浮层通用规则」：定位首选相邻位 → 空间不足翻转 → 仍不足贴边收齐；
   * 先隐藏量尺寸再显示，不闪烁；Esc 与点击外部关闭；焦点关闭后回到触发器；
   * 嵌套：浮层内再开浮层时，内层不视为外层的「外部」（同根标识 data-floating-root）。
   */
  import { getContext, setContext } from "svelte";
  import { computeOverlayPosition, focusableIn } from "./_overlay";
  import { cx } from "../utils";
  import Portal from "./Portal.svelte";

  let {
    open,
    anchor = null,
    onClose,
    placement = "bottom-start",
    layer = "overlay",
    matchWidth = false,
    initialFocus = "none",
    closeOnEscape = true,
    closeOnOutside = true,
    returnFocus = true,
    id,
    class: className,
    style,
    tabindex,
    onkeydown: onkeydownUser,
    children,
    ...rest
  }: FloatingProps = $props();

  // 同一根浮层及其内嵌套的浮层共享一个根标识，用于区分「点击外部」与「点击内层浮层」
  const inherited = getContext<string | null>("ax-floating-root");
  const uid = $props.id();
  const rootId = inherited ?? `ax-floating-root-${uid}`;
  setContext("ax-floating-root", rootId);

  let panel = $state<HTMLDivElement>();
  let pos = $state<Position | null>(null);
  const visible = $derived(pos !== null);

  const panelStyle = $derived.by(() => {
    const parts: string[] = [];
    if (style) parts.push(style);
    if (pos) {
      parts.push(`top: ${pos.top}px`, `left: ${pos.left}px`);
      if (pos.minWidth) parts.push(`min-width: ${pos.minWidth}px`);
    }
    return parts.join("; ");
  });

  function inSameRoot(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return target.closest("[data-floating-root]")?.getAttribute("data-floating-root") === rootId;
  }

  // 定位：先隐藏量尺寸再显示；窗口变化、页面或容器滚动、内容尺寸变化时重算
  $effect(() => {
    const p = panel;
    const a = anchor;
    if (!open || !p) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = a?.getBoundingClientRect() ?? { top: 0, left: 0, width: 0, height: 0 };
      const measured = p.getBoundingClientRect();
      const minWidth = matchWidth ? Math.round(rect.width) : undefined;
      const next = computeOverlayPosition(
        rect,
        { width: minWidth ? Math.max(measured.width, minWidth) : measured.width, height: measured.height },
        { width: document.documentElement.clientWidth, height: window.innerHeight },
        { placement },
      );
      pos = { ...next, minWidth };
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("resize", schedule);
    // 捕获阶段：任意滚动容器滚动时都重算，浮层跟随锚点
    window.addEventListener("scroll", schedule, true);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(schedule);
      observer.observe(p);
      if (a) observer.observe(a);
    }
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      observer?.disconnect();
      // 面板收起后不再保留上一次的定位，下次打开重新量
      pos = null;
    };
  });

  // 显示之后：移入焦点、接通 Esc 与点击外部、卸载时焦点回归
  $effect(() => {
    if (!open || !visible) return;
    const p = panel;
    const a = anchor;
    if (!p) return;

    if (initialFocus === "first") (focusableIn(p)[0] ?? p).focus();
    else if (initialFocus === "panel") p.focus();

    const onDocKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || !closeOnEscape) return;
      event.preventDefault();
      onClose("escape");
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!closeOnOutside) return;
      if (a?.contains(event.target as Node) || inSameRoot(event.target)) return;
      onClose("outside");
    };
    document.addEventListener("keydown", onDocKey);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onDocKey);
      document.removeEventListener("pointerdown", onPointerDown);
      // 焦点回归：面板卸载后焦点落到 body，或仍停在面板内时还给触发器；
      // 用户已把焦点移到别处（如点在外部按钮上）时不抢焦点
      if (!returnFocus) return;
      const active = document.activeElement;
      const movedElsewhere = active instanceof HTMLElement && active !== document.body && !p.contains(active);
      if (a && document.contains(a) && !movedElsewhere) a.focus();
    };
  });

  function handleKeydown(event: KeyboardEvent) {
    onkeydownUser?.(event);
    if (event.defaultPrevented) return;
    // 在面板内处理 Esc 并阻断：嵌套浮层打开时只关最内层
    if (event.key === "Escape" && closeOnEscape) {
      event.preventDefault();
      event.stopPropagation();
      onClose("escape");
    }
  }
</script>

{#if open}
  <Portal>
    <!-- 面板的语义角色（menu / dialog / tooltip…）与是否可聚焦由使用方按浮层语义传入；
         这里统一接通 Esc 与点击外部关闭，与规范「浮层通用规则」一致 -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      bind:this={panel}
      {...rest}
      {id}
      data-floating-root={rootId}
      data-placement={pos?.placement}
      tabindex={tabindex ?? (initialFocus === "panel" ? -1 : undefined)}
      class={cx("ax-floating", `ax-floating--${layer}`, { "ax-floating--hidden": !visible }, className)}
      style={panelStyle}
      onkeydown={handleKeydown}
    >
      {@render children?.()}
    </div>
  </Portal>
{/if}
