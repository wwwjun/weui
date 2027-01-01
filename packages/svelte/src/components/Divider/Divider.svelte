<script module lang="ts">
  export interface DividerProps extends Record<string, unknown> {
    /** 水平（默认）或竖直；竖直在 flex / grid 容器内随容器拉伸 */
    orientation?: "horizontal" | "vertical";
    /** 虚线，仅用于次要分节 */
    dashed?: boolean;
    /** 分隔线上的文字，12px；有文字时文字作为普通文本被读出（如「或」） */
    children?: import("svelte").Snippet;
    class?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  /**
   * Divider · 无文字时是装饰性分隔（role=separator）。
   * 带文字时不加 role：separator 的子内容对辅助技术是隐藏的，那样文字会读不出来。
   */
  import { cx } from "../../utils";

  let {
    orientation = "horizontal",
    dashed = false,
    class: className,
    children,
    ref = $bindable(null),
    ...rest
  }: DividerProps = $props();

  const vertical = $derived(orientation === "vertical");
  const hasText = $derived(!vertical && children != null);
</script>

<div
  bind:this={ref}
  {...rest}
  role={hasText ? undefined : "separator"}
  aria-orientation={vertical ? "vertical" : undefined}
  class={cx("ax-divider", { "ax-divider--vertical": vertical, "ax-divider--dashed": dashed && !vertical }, className)}
>
  {#if hasText}<span class="ax-divider__text">{@render children!()}</span>{/if}
</div>
