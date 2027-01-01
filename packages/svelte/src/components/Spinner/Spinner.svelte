<script module lang="ts">
  /** sm 16（按钮内）/ md 32（独立），默认 md */
  export type SpinnerSize = "sm" | "md";

  export interface SpinnerProps extends Record<string, unknown> {
    size?: SpinnerSize;
    /** 提供后成为 role=status 并播报该文案；不提供时对辅助技术隐藏 */
    label?: string;
    class?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLSpanElement | null;
  }
</script>

<script lang="ts">
  /** Spinner · 线框圆环 */
  import { cx } from "../../utils";

  let { size = "md", label, class: className, ref = $bindable(null), ...rest }: SpinnerProps = $props();
</script>

<span
  bind:this={ref}
  {...rest}
  class={cx("ax-spinner", `ax-spinner--${size}`, className)}
  role={label ? "status" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : true}
></span>
