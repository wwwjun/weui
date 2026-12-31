/**
 * 模态层栈（Modal / Drawer 通用，框架无关）。
 *
 * 能力：页面滚动锁定（按打开的模态层数计数，全部关闭后才恢复）、焦点锁定、Esc 关闭。
 * 多层同时打开（如 Modal 上再叠 Drawer、或弹窗里再弹确认框）时按打开顺序成栈：
 * 只有栈顶层持有焦点陷阱并响应 Esc，下层临时挂起；顶层关闭后下层恢复。
 * 这样两个 document 级 focusin 监听不会互相把焦点抢回各自面板（否则会无限递归）。
 *
 * React / Vue / Svelte 三库的 useModalLayer 都只是本控制器的薄适配（打开时 openModalLayer、
 * 关闭 / 卸载时 dispose），栈语义与焦点行为只在此时维护一份。
 */
import { lockScroll, trapFocus, type CloseReason } from "./overlay.js";

export interface ModalLayerOptions {
  onClose: (reason: CloseReason) => void;
  /** 打开时聚焦的元素；缺省为面板内第一个可聚焦元素 */
  initialFocus?: HTMLElement | null;
  closeOnEscape?: boolean;
  /** 是否锁定 body 滚动；容器内渲染（局部模态）时应关闭，默认 true */
  lockScroll?: boolean;
}

export interface ModalLayerHandle {
  /** 面板上的 keydown：在面板内处理 Esc 并阻断，让内层弹层优先；非最上层不抢 */
  handleKeyDown(event: KeyboardEvent): void;
  /** 关闭 / 卸载时调用：出栈、恢复下层焦点陷阱、释放滚动锁计数（幂等） */
  dispose(): void;
}

interface LayerEntry {
  panel: HTMLElement;
  initialFocus: HTMLElement | null;
  /** 当前是否持有焦点陷阱（仅栈顶层非空） */
  releaseTrap: (() => void) | null;
}

/** 打开的模态层栈（栈顶 = 最后打开的一层） */
const layerStack: LayerEntry[] = [];

/** 仅栈顶层持有焦点陷阱；层切换时挂起 / 恢复下层 */
function syncFocusTrap() {
  const top = layerStack[layerStack.length - 1] ?? null;
  for (const layer of layerStack) {
    if (layer === top) {
      layer.releaseTrap ??= trapFocus(layer.panel, { initialFocus: layer.initialFocus });
    } else if (layer.releaseTrap !== null) {
      const release = layer.releaseTrap;
      layer.releaseTrap = null;
      release();
    }
  }
}

/** 滚动锁定按打开的模态层数计数，全部关闭后才恢复 */
let scrollLockCount = 0;
let releaseBodyScroll: (() => void) | null = null;

function acquireScrollLock(): () => void {
  if (scrollLockCount === 0) releaseBodyScroll = lockScroll();
  scrollLockCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockCount -= 1;
    if (scrollLockCount === 0) {
      releaseBodyScroll?.();
      releaseBodyScroll = null;
    }
  };
}

/**
 * 打开一层模态：立即入栈并接管焦点陷阱（挂起下层）、按需锁滚动、监听 document 的 Esc。
 * 调用方拿到 handle 后把 `handleKeyDown` 挂到面板的 keydown 上，并在关闭 / 卸载时调用 `dispose()`。
 */
export function openModalLayer(panel: HTMLElement, options: ModalLayerOptions): ModalLayerHandle {
  const layer: LayerEntry = { panel, initialFocus: options.initialFocus ?? null, releaseTrap: null };
  layerStack.push(layer);
  syncFocusTrap();

  const releaseScroll = options.lockScroll === false ? undefined : acquireScrollLock();

  const onDocKey = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented || (options.closeOnEscape ?? true) === false) return;
    // 只由最上层响应 Esc，避免多层同时关闭
    if (layerStack[layerStack.length - 1] !== layer) return;
    event.preventDefault();
    options.onClose("escape");
  };
  document.addEventListener("keydown", onDocKey);

  let disposed = false;

  return {
    handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      if (layerStack[layerStack.length - 1] !== layer) return;
      if (event.key === "Escape" && (options.closeOnEscape ?? true)) {
        event.preventDefault();
        event.stopPropagation();
        options.onClose("escape");
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      document.removeEventListener("keydown", onDocKey);
      const release = layer.releaseTrap;
      layer.releaseTrap = null;
      release?.();
      const index = layerStack.indexOf(layer);
      if (index >= 0) layerStack.splice(index, 1);
      syncFocusTrap();
      releaseScroll?.();
    },
  };
}
