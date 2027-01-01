/**
 * 通用组合式函数：方向键漫游的 Vue 薄适配。算法实现在 @weui-skill/core（RovingFocus 控制器），
 * 三库共享同一份，不再各写一遍。
 * （受控 / 非受控状态在 Vue 侧由 defineModel + 本地 ref 兜底承担，不再单独封装。）
 */
import { RovingFocus, type RovingFocusOptions } from "@weui-skill/core";

export type { RovingFocusOptions };

/**
 * 方向键漫游（roving tabindex）：容器挂 @keydown，只有当前项 tabIndex=0，其余 -1。
 * ← → ↑ ↓ Home End 与 typeahead 由 core 的 RovingFocus 处理；调用方只需在 onMove 里更新「当前项」。
 */
export function useRovingFocus(options: RovingFocusOptions) {
  const controller = new RovingFocus(options);

  function focusItem(container: HTMLElement, index: number) {
    controller.focusItem(container, index);
  }

  function onKeyDown(event: Event) {
    controller.keydown(event as KeyboardEvent, event.currentTarget as HTMLElement);
  }

  return { onKeyDown, focusItem };
}
