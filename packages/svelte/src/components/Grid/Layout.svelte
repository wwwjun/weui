<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface LayoutPartProps {
    class?: string;
    style?: string;
    children?: Snippet;
  }

  export interface SiderProps extends LayoutPartProps {
    /** 侧栏定宽（px），默认由内容撑开 */
    width?: number;
  }

  export interface LayoutProps {
    /** 含侧栏时切换为横向骨架；缺省时自动检测子级中的 LayoutSider */
    hasSider?: boolean;
    class?: string;
    style?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /**
   * Layout · 页面骨架：Header / Sider / Content / Footer；窄屏侧栏回到内容上方。
   * 配套组件 LayoutHeader / LayoutSider / LayoutContent / LayoutFooter（React 版的 Layout.Header 等）。
   * Sider 自动检测经 context 上报：子级 Sider 挂载时标记，显式 hasSider 优先。
   */
  import { setContext } from "svelte";
  import { cx } from "../../utils";

  let { hasSider, class: className, style, children }: LayoutProps = $props();

  let siderSeen = $state(false);
  setContext("ax-layout", {
    markSider: () => (siderSeen = true),
  });

  const withSider = $derived(hasSider ?? siderSeen);
</script>

<section class={cx("ax-layout", withSider && "ax-layout--has-sider", className)} style={style}>
  {@render children?.()}
</section>
