<script module lang="ts">
  import type { LayoutPartProps } from "./Layout.svelte";

  export interface LayoutContentProps extends LayoutPartProps {}
</script>

<script lang="ts">
  /** Layout 内容区（React 版 Layout.Content） */
  import { cx } from "../../utils";

  let { class: className, style, children }: LayoutContentProps = $props();
</script>

<main class={cx("ax-layout__content", className)} style={style}>{@render children?.()}</main>
