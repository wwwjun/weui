<script module lang="ts">
  import type { LayoutPartProps } from "./Layout.svelte";

  export interface LayoutFooterProps extends LayoutPartProps {}
</script>

<script lang="ts">
  /** Layout 页脚（React 版 Layout.Footer） */
  import { cx } from "../../utils";

  let { class: className, style, children }: LayoutFooterProps = $props();
</script>

<footer class={cx("ax-layout__footer", className)} style={style}>{@render children?.()}</footer>
