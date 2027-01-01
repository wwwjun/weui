<script module lang="ts">
  export interface RadioProps extends Record<string, unknown> {
    /** 作为可见标签的文字；不提供时必须给 aria-label */
    children?: import("svelte").Snippet;
    class?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLInputElement | null;
  }
</script>

<script lang="ts">
  /** Radio · 同一 name 的单选项为一组；结构同 Checkbox */
  import { cx } from "../../utils";

  let { children, class: className, ref = $bindable(null), ...rest }: RadioProps = $props();
</script>

<label class={cx("ax-check", "ax-check--radio", className)}>
  <input bind:this={ref} {...rest} type="radio" class="ax-check__input" />
  {#if children}<span class="ax-check__label">{@render children()}</span>{/if}
</label>
