<script module lang="ts">
  export interface KbdProps {
    class?: string;
    children?: import("svelte").Snippet;
  }
</script>

<script lang="ts">
  /** Kbd · 键帽：1px 边、0 圆角、等宽 12px */
  import { cx } from "../../utils";

  let { class: className, children }: KbdProps = $props();
</script>

<kbd class={cx("ax-kbd", className)}>{@render children?.()}</kbd>
