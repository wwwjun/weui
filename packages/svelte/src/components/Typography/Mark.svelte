<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface MarkProps {
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Mark · 标记文字：action 色 + 1px 底线 */
  import { cx } from "../../utils";

  let { class: className, children }: MarkProps = $props();
</script>

<mark class={cx("ax-typography--mark", className)}>{@render children?.()}</mark>
