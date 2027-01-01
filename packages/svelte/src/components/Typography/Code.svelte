<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface CodeProps {
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Code · 行内代码：等宽 12px + 1px 边 + surface-muted 底 */
  import { cx } from "../../utils";

  let { class: className, children }: CodeProps = $props();
</script>

<code class={cx("ax-typography__code", className)}>{@render children?.()}</code>
