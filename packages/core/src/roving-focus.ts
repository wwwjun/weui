/**
 * 方向键漫游（roving tabindex）——框架无关实现。
 *
 * 容器挂 keydown（`roving.keydown(event, container)`），只有当前项 tabIndex=0，其余 -1。
 * ← → ↑ ↓ Home End 与 typeahead 由这里统一处理；调用方只需在 onMove 里更新「当前项」。
 * React / Vue / Svelte 三库的 useRovingFocus 都只是对本控制器的薄包装。
 */
export interface RovingFocusOptions {
  /** 容器内可漫游的项 */
  itemSelector: string;
  orientation?: "horizontal" | "vertical" | "both";
  /** both 方向时每行的项数，用于上下键 */
  columns?: number;
  /** 到头后是否循环，默认 true */
  loop?: boolean;
  /** 按首字母跳转到以该字符开头的项 */
  typeahead?: boolean;
  /** 焦点移到第 index 项时调用（用于同步选中状态） */
  onMove?: (index: number, item: HTMLElement) => void;
}

const DISABLED = "[disabled],[aria-disabled='true']";

export class RovingFocus {
  /** 可整体替换（React 侧每次渲染同步最新回调）；内部读取始终取当前值 */
  options: RovingFocusOptions;
  #typed = { buffer: "", at: 0 };

  constructor(options: RovingFocusOptions) {
    this.options = options;
  }

  itemsOf(container: HTMLElement): HTMLElement[] {
    return Array.from(container.querySelectorAll<HTMLElement>(this.options.itemSelector)).filter(
      (el) => !el.matches(DISABLED),
    );
  }

  focusItem(container: HTMLElement, index: number): void {
    const items = this.itemsOf(container);
    const item = items[index];
    if (!item) return;
    item.focus();
    this.options.onMove?.(index, item);
  }

  keydown(event: KeyboardEvent, container: HTMLElement): void {
    const opts = this.options;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const items = this.itemsOf(container);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const from = current === -1 ? 0 : current;
    const last = items.length - 1;
    const loop = opts.loop ?? true;
    const orientation = opts.orientation ?? "both";
    let next: number | null = null;

    const forward = ["ArrowRight", "ArrowDown"].includes(event.key)
      ? orientation === "vertical"
        ? event.key === "ArrowDown"
        : orientation === "horizontal"
          ? event.key === "ArrowRight"
          : true
      : false;
    const backward = ["ArrowLeft", "ArrowUp"].includes(event.key)
      ? orientation === "vertical"
        ? event.key === "ArrowUp"
        : orientation === "horizontal"
          ? event.key === "ArrowLeft"
          : true
      : false;

    if (forward || backward) {
      const step =
        orientation === "both" && (event.key === "ArrowDown" || event.key === "ArrowUp") ? opts.columns ?? 1 : 1;
      const delta = forward ? step : -step;
      next = from + delta;
      if (next < 0) next = loop ? last + 1 + next : 0;
      else if (next > last) next = loop ? next - last - 1 : last;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = last;
    } else if (opts.typeahead && event.key.length === 1 && event.key !== " ") {
      // 首字母跳转：从当前项之后开始找，含循环，800ms 内连续输入拼成前缀
      const now = Date.now();
      const state = this.#typed;
      state.buffer = now - state.at < 800 ? state.buffer + event.key : event.key;
      state.at = now;
      const prefix = state.buffer.toLowerCase();
      for (let offset = 1; offset <= items.length; offset++) {
        const candidate = (from + offset) % items.length;
        if ((items[candidate]!.textContent ?? "").trim().toLowerCase().startsWith(prefix)) {
          next = candidate;
          break;
        }
      }
      if (next !== null) {
        event.preventDefault();
        this.focusItem(container, next);
      }
      return;
    }

    if (next === null) return;
    event.preventDefault();
    this.focusItem(container, next);
  }
}
