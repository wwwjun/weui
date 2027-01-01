<script module lang="ts">
  import { getContext } from "svelte";
  import type { SiderProps } from "./Layout.svelte";

  export interface LayoutSiderProps extends SiderProps {}
</script>

<script lang="ts">
  /** Layout 侧栏（React 版 Layout.Sider）：挂载时向 Layout 上报，触发 has-sider 自动检测 */
  import { cx } from "../../utils";

  let { width, class: className, style, children }: LayoutSiderProps = $props();

  const layout = getContext<{ markSider: () => void } | null>("ax-layout");
  // 子组件挂载早于父级 effect 收尾，这里的上报先于布局类名的最终计算
  $effect(() => {
    layout?.markSider();
  });
</script>

<aside
  class={cx("ax-layout__sider", className)}
  style={width !== undefined ? `flex: 0 0 ${width}px; width: ${width}px;${style ?? ""}` : style}
>
  {@render children?.()}
</aside>
