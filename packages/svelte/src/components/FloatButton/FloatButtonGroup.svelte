<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface FloatButtonGroupProps extends Record<string, unknown> {
    children: Snippet;
    class?: string;
  }
</script>

<script lang="ts">
  /** 悬浮按钮组：同屏 ≤ 1 组，纵向堆叠在固定角落，组内只有一个主操作 */
  import { cx } from "../../utils";

  let { children, class: className }: FloatButtonGroupProps = $props();
</script>

<div class={cx("ax-floatbutton-group", className)}>
  {@render children()}
</div>
