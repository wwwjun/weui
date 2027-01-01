/**
 * 模态层（Modal / Drawer 通用）：滚动锁定、焦点锁定、Esc 关闭。
 * 用法：组件里 `let panel = $state<HTMLElement>(); const layer = useModalLayer(() => open, () => panel, { onClose })`，
 * 面板 `bind:this={panel}` 且 `onkeydown={layer.keydown}`，使嵌套在内层的弹层优先处理 Esc。
 * 面板常经由 Portal 渲染、比组件初始化晚一拍才出现，所以锁在面板真正挂载后再启动。
 *
 * 栈语义（多层同时打开仅栈顶层持有焦点陷阱与 Esc、滚动锁按层计数）统一由 @weui-skill/core 的
 * openModalLayer 实现，本函数只做 Svelte $effect 生命周期适配。
 */
import { openModalLayer, type ModalLayerHandle } from "@weui-skill/core";
import type { CloseReason } from "./_overlay";

export interface ModalLayerOptions {
  onClose: (reason: CloseReason) => void;
  /** 打开时聚焦的元素；缺省为面板内第一个可聚焦元素 */
  initialFocus?: HTMLElement | null;
  closeOnEscape?: boolean;
  /** 是否锁定 body 滚动；容器内渲染（局部模态）时应关闭，默认 true */
  lockScroll?: boolean;
}

export function useModalLayer(
  getOpen: () => boolean,
  getPanel: () => HTMLElement | null,
  options: ModalLayerOptions,
) {
  /** 本实例对应的模态层句柄（供面板 keydown 转发） */
  let ownLayer: ModalLayerHandle | null = null;

  $effect(() => {
    const panel = getPanel();
    if (!getOpen() || !panel) return;

    const layer = openModalLayer(panel, {
      onClose: (reason) => options.onClose(reason),
      initialFocus: options.initialFocus ?? null,
      closeOnEscape: options.closeOnEscape,
      lockScroll: options.lockScroll,
    });
    ownLayer = layer;

    return () => {
      layer.dispose();
      if (ownLayer === layer) ownLayer = null;
    };
  });

  return {
    /** 面板上的 keydown：在面板内处理 Esc 并阻断，让内层弹层优先；非最上层不抢 */
    keydown(event: KeyboardEvent) {
      ownLayer?.handleKeyDown(event);
    },
  };
}
