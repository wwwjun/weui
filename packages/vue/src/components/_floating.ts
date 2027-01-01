/**
 * 浮层系统（Vue 版）：所有锚点浮层（Dropdown / Select / Popover / Tooltip …）的公共实现。
 * 落实 references/components.md「浮层通用规则」：
 *   定位：首选锚点相邻位 → 空间不足翻转 → 仍不足贴边收齐；先隐藏量尺寸再显示，不闪烁；
 *   关闭：Esc、点击外部两条路径；焦点关闭后回到触发器；
 *   嵌套：浮层内再开浮层时，内层不视为外层的「外部」。
 * 位置计算 / 焦点 / 滚动锁在 _overlay.ts（纯 DOM，与框架无关，与 React 版同源）。
 */
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  provide,
  reactive,
  ref,
  useId,
  watch,
  watchPostEffect,
  type CSSProperties,
  type Ref,
} from "vue";
import { computeOverlayPosition, focusableIn, type Placement } from "./_overlay";
import { openModalLayer, type ModalLayerHandle } from "@weui-skill/core";

/**
 * 从触发器宿主元素解析第一个真实 DOM 元素作为浮层锚点。
 * 约定：触发器插槽外层包一个宿主元素（如 display:contents 的 span）并传入其 ref，
 * 插槽渲染单个原生元素（如 button）；watchPostEffect 保证取到 patch 后的节点。
 */
export function useTriggerEl(host: Ref<HTMLElement | null>): Ref<HTMLElement | null> {
  const el = ref<HTMLElement | null>(null);
  watchPostEffect(() => {
    const root = host.value;
    el.value = root?.firstElementChild instanceof HTMLElement ? root.firstElementChild : null;
  });
  return el;
}

export type FloatingLayer = "dropdown" | "overlay" | "modal" | "toast" | "tooltip";
export type CloseReason = "escape" | "outside";

const ROOT_KEY = "axFloatingRootId";

/** 同一根浮层及其内嵌套的浮层共享一个根标识：内层注入外层的 rootId，外层取自身 id */
export function useFloatingRootId(): string {
  const inherited = inject<string | null>(ROOT_KEY, null);
  const own = useId();
  const rootId = inherited ?? own;
  provide(ROOT_KEY, rootId);
  return rootId;
}

/** 事件目标是否落在与当前浮层同根的浮层面板内 */
export function inSameRoot(target: EventTarget | null, rootId: string): boolean {
  if (!(target instanceof Element)) return false;
  return target.closest("[data-floating-root]")?.getAttribute("data-floating-root") === rootId;
}

export interface FloatingOptions {
  open: Ref<boolean>;
  /** 触发器元素（模板 ref） */
  anchor: Ref<HTMLElement | null>;
  /** 面板元素（模板 ref，浮层面板节点） */
  panel: Ref<HTMLElement | null>;
  onClose: (reason: CloseReason) => void;
  /** 首选位置，默认 bottom-start */
  placement?: Ref<Placement | undefined> | Placement;
  /** 层级，只用语义层级 token，默认 overlay */
  layer?: FloatingLayer;
  /** 面板最小宽度与触发器等宽（下拉类） */
  matchWidth?: boolean;
  /** 打开后把焦点移入面板：first = 面板内第一个可聚焦元素，panel = 面板本身；可传 Ref 动态切换 */
  initialFocus?: "first" | "panel" | "none" | Ref<"first" | "panel" | "none">;
  closeOnEscape?: boolean;
  closeOnOutside?: boolean;
  /** 关闭后是否把焦点还给触发器；悬停型浮层（Tooltip）应关掉，避免 focus 又触发显示 */
  returnFocus?: boolean;
}

interface Position {
  top: number;
  left: number;
  minWidth?: number;
  placement: Placement;
}

/**
 * Floating 行为组合式：定位（先隐藏量尺寸再显示）+ Esc / 点击外部 + 焦点回归。
 * 面板节点挂载后启动；窗口变化、任意容器滚动、内容尺寸变化时重算。
 */
export function useFloating(options: FloatingOptions) {
  const rootId = useFloatingRootId();
  const pos = ref<Position | null>(null);
  const visible = computed(() => pos.value !== null);
  let frame = 0;
  let observer: ResizeObserver | undefined;
  let onDocKey: ((e: KeyboardEvent) => void) | null = null;
  let onPointerDown: ((e: PointerEvent) => void) | null = null;

  const placementOf = () => (typeof options.placement === "object" ? options.placement.value : options.placement);

  function update() {
    frame = 0;
    const panel = options.panel.value;
    if (!panel) return;
    const anchorRect = options.anchor.value?.getBoundingClientRect();
    const rect = anchorRect ?? { top: 0, left: 0, width: 0, height: 0 };
    const measured = panel.getBoundingClientRect();
    const minWidth = options.matchWidth ? Math.round(rect.width) : undefined;
    const next = computeOverlayPosition(
      rect,
      { width: minWidth ? Math.max(measured.width, minWidth) : measured.width, height: measured.height },
      { width: document.documentElement.clientWidth, height: window.innerHeight },
      { placement: placementOf() ?? "bottom-start" },
    );
    pos.value = { ...next, minWidth };
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function start() {
    const panel = options.panel.value;
    if (!panel) return;
    update();
    window.addEventListener("resize", schedule);
    // 捕获阶段：任意滚动容器滚动时都重算，浮层跟随锚点
    window.addEventListener("scroll", schedule, true);
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(schedule);
      observer.observe(panel);
      if (options.anchor.value) observer.observe(options.anchor.value);
    }
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    window.removeEventListener("resize", schedule);
    window.removeEventListener("scroll", schedule, true);
    observer?.disconnect();
    observer = undefined;
  }

  // 面板挂载 / open 变化时启动定位循环
  watch(
    [options.open, () => options.panel.value],
    ([open, panel]) => {
      if (open && panel) start();
      else stop();
    },
    { flush: "post" },
  );

  // open → false（Esc / 点外部 / 使用方关闭）时焦点回归触发器：
  // 面板卸载后焦点落在 body 时还给锚点；用户已把焦点移到别处（如点在外部按钮上）时不抢焦点。
  // 组件整体卸载的回归在 onBeforeUnmount，这里补「仅面板关闭」的路径。
  watch(options.open, async (o) => {
    if (o || (options.returnFocus ?? true) === false) return;
    await nextTick();
    const anchor = options.anchor.value;
    if (!anchor || !document.contains(anchor)) return;
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body) return;
    anchor.focus();
  });

  // 显示之后：移入焦点、接通 Esc 与点击外部、关闭时焦点回归
  watch(visible, (visible) => {
    const panel = options.panel.value;
    const anchor = options.anchor.value;
    if (!visible || !panel) return;

    const focusOpt = options.initialFocus ?? "none";
    const initialFocus = typeof focusOpt === "object" ? focusOpt.value : focusOpt;
    if (initialFocus === "first") (focusableIn(panel)[0] ?? panel).focus();
    else if (initialFocus === "panel") panel.focus();

    onDocKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || (options.closeOnEscape ?? true) === false) return;
      event.preventDefault();
      options.onClose("escape");
    };
    onPointerDown = (event: PointerEvent) => {
      if ((options.closeOnOutside ?? true) === false) return;
      if (anchor?.contains(event.target as Node) || inSameRoot(event.target, rootId)) return;
      options.onClose("outside");
    };
    document.addEventListener("keydown", onDocKey);
    document.addEventListener("pointerdown", onPointerDown);
  });

  onBeforeUnmount(() => {
    stop();
    if (onDocKey) document.removeEventListener("keydown", onDocKey);
    if (onPointerDown) document.removeEventListener("pointerdown", onPointerDown);
    // 焦点回归：面板卸载后焦点落到 body，或仍停在面板内时还给触发器；
    // 用户已把焦点移到别处（如点在外部按钮上）时不抢焦点
    if ((options.returnFocus ?? true) === false) return;
    const anchor = options.anchor.value;
    const active = document.activeElement;
    const panel = options.panel.value;
    const movedElsewhere = active instanceof HTMLElement && active !== document.body && !(panel && panel.contains(active));
    if (anchor && document.contains(anchor) && !movedElsewhere) anchor.focus();
  });

  /** 面板内 Esc 处理：嵌套浮层打开时只关最内层 */
  function panelOnKeyDown(event: Event) {
    const kb = event as KeyboardEvent;
    if (kb.defaultPrevented) return;
    if (kb.key === "Escape" && (options.closeOnEscape ?? true)) {
      kb.preventDefault();
      kb.stopPropagation();
      options.onClose("escape");
    }
  }

  // reactive 包装：模板 / 渲染函数中 floating.panelStyle 等嵌套 ref 自动解包
  return reactive({
    rootId,
    visible,
    /** 绑定到面板 :style */
    panelStyle: computed<CSSProperties>(() => ({
      top: pos.value ? `${pos.value.top}px` : undefined,
      left: pos.value ? `${pos.value.left}px` : undefined,
      minWidth: pos.value?.minWidth ? `${pos.value.minWidth}px` : undefined,
    })),
    placementAttr: computed(() => pos.value?.placement),
    panelOnKeyDown,
  });
}

export interface ModalLayerOptions {
  /** 面板的模板 ref */
  panelRef: Ref<HTMLElement | null>;
  onClose: (reason: CloseReason) => void;
  /** 打开时聚焦的元素 getter；缺省为面板内第一个可聚焦元素 */
  initialFocus?: () => HTMLElement | null;
  closeOnEscape?: boolean;
  /** 是否锁定 body 滚动；容器内渲染（局部模态）时应关闭，默认 true */
  lockScroll?: boolean;
}

/**
 * 模态层（Modal / Drawer 通用）：滚动锁定、焦点锁定、Esc 关闭。
 * 栈语义（多层同时打开仅栈顶层持有焦点陷阱与 Esc、滚动锁按层计数）统一由 @weui-skill/core 的
 * openModalLayer 实现，本组合式函数只做 Vue 生命周期适配：面板挂载后入栈，关闭 / 卸载时出栈。
 * 面板常经由 Teleport 渲染、比本组件晚一帧才出现，所以锁在面板真正挂载后再启动。
 */
export function useModalLayer(open: Ref<boolean>, options: ModalLayerOptions) {
  let layer: ModalLayerHandle | null = null;

  function disposeLayer() {
    if (!layer) return;
    const current = layer;
    layer = null;
    current.dispose();
  }

  watch(
    [open, () => options.panelRef.value],
    ([isOpen, panel]) => {
      // 状态切换时先释放旧层
      disposeLayer();
      if (!isOpen || !panel) return;
      layer = openModalLayer(panel, {
        onClose: (reason) => options.onClose(reason),
        initialFocus: options.initialFocus?.() ?? null,
        closeOnEscape: options.closeOnEscape,
        lockScroll: options.lockScroll,
      });
    },
    { flush: "post" },
  );

  onBeforeUnmount(disposeLayer);

  function panelOnKeyDown(event: Event) {
    layer?.handleKeyDown(event as KeyboardEvent);
  }

  return { panelOnKeyDown };
}

/** 测试与使用方辅助：与 React 版 focusableIn 同源 */
export { focusableIn };
