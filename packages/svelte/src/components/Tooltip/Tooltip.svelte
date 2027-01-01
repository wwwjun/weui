<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { Placement } from "../_overlay";

  /** 触发器收到的事件集与 aria-describedby，接到触发元素上 */
  export interface TooltipTriggerArgs {
    onmouseenter: () => void;
    onmouseleave: () => void;
    onfocus: () => void;
    onblur: () => void;
    "aria-describedby": string | undefined;
  }

  export interface TooltipProps extends Record<string, unknown> {
    /** 提示文案 */
    title: string | Snippet;
    /** 触发器 snippet：把参数里的事件与 aria-describedby 接到触发元素上 */
    children: Snippet<[TooltipTriggerArgs]>;
    /** 首选位置，默认 top-center（箭头在提示底部） */
    placement?: Placement;
    id?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * Tooltip：墨色底（action）+ on-action 字、2px 圆角、内边距 8×12、12px、最大宽 240、
   * 底部 4px 箭头；悬停或聚焦显示；aria-describedby + role="tooltip"。
   * 与 React 版的差异：无 cloneElement，触发器经 snippet 注入事件集；
   * 锚点统一是包装 span（display:inline-flex 包住触发元素，定位矩形一致）。
   */
  import Floating from "../Floating.svelte";
  import { cx } from "../../utils";

  let { title, children, placement = "top", id: idProp, class: className }: TooltipProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const tooltipId = $derived(idProp ?? `ax-tooltip-${autoId}`);

  let open = $state(false);
  let anchorEl = $state<HTMLElement | null>(null);
  /** 延迟隐藏计时器：从触发器移向提示框的间隙内不闪关 */
  let hideTimer: number | null = null;

  function clearHideTimer() {
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }
  }

  function show() {
    clearHideTimer();
    open = true;
  }

  /** 移出后延迟收起：移入提示框时 mouseenter 会取消 */
  function scheduleHide() {
    clearHideTimer();
    hideTimer = window.setTimeout(() => {
      hideTimer = null;
      open = false;
    }, 120);
  }

  $effect(() => () => clearHideTimer());

  const triggerArgs = $derived<TooltipTriggerArgs>({
    onmouseenter: show,
    onmouseleave: scheduleHide,
    onfocus: show,
    onblur: () => {
      clearHideTimer();
      open = false;
    },
    // 面板只在打开时渲染，关闭态不输出指向不存在节点的 id
    "aria-describedby": open ? tooltipId : undefined,
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
  class="ax-tooltip__trigger"
  bind:this={anchorEl}
  onmouseenter={triggerArgs.onmouseenter}
  onmouseleave={triggerArgs.onmouseleave}
  onfocusin={triggerArgs.onfocus}
  onfocusout={triggerArgs.onblur}
>
  {@render children(triggerArgs)}
</span>
<Floating
  {open}
  anchor={anchorEl}
  {placement}
  layer="tooltip"
  onClose={() => {
    clearHideTimer();
    open = false;
  }}
  returnFocus={false}
  id={tooltipId}
  role="tooltip"
  class={cx("ax-tooltip", className)}
  onmouseenter={clearHideTimer}
  onmouseleave={scheduleHide}
>
  <span class="ax-tooltip__content">
    {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
  </span>
</Floating>
