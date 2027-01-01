<script module lang="ts">
  import type { LayoutPartProps } from "./Layout.svelte";

  export interface LayoutHeaderProps extends LayoutPartProps {}
</script>

<script lang="ts">
  /** Layout 页头（React 版 Layout.Header） */
  import { cx } from "../../utils";

  let { class: className, style, children }: LayoutHeaderProps = $props();
</script>

<header class={cx("ax-layout__header", className)} style={style}>{@render children?.()}</header>
