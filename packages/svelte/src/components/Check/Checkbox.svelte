<script module lang="ts">
  export interface CheckboxProps extends Record<string, unknown> {
    /** 作为可见标签的文字；不提供时必须给 aria-label */
    children?: import("svelte").Snippet;
    /** 半选：只对 checkbox 有意义，通过原生 indeterminate 暴露给辅助技术（读作 mixed） */
    indeterminate?: boolean;
    class?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLInputElement | null;
  }
</script>

<script lang="ts">
  /** Checkbox · 原生 input 即可见控件，整行 label 可点（点击区高度 ≥ 44） */
  import { cx } from "../../utils";

  let {
    children,
    class: className,
    indeterminate = false,
    ref = $bindable(null),
    ...rest
  }: CheckboxProps = $props();

  // 半选通过原生 indeterminate 属性暴露（读作 mixed）
  $effect(() => {
    if (ref) ref.indeterminate = Boolean(indeterminate);
  });
</script>

<label class={cx("ax-check", "ax-check--checkbox", className)}>
  <input bind:this={ref} {...rest} type="checkbox" class="ax-check__input" />
  {#if children}<span class="ax-check__label">{@render children()}</span>{/if}
</label>
