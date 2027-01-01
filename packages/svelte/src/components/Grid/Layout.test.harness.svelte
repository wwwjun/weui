<script lang="ts">
  /** 测试夹具：Layout 组合 */
  import Layout from "./Layout.svelte";
  import LayoutHeader from "./LayoutHeader.svelte";
  import LayoutSider from "./LayoutSider.svelte";
  import LayoutContent from "./LayoutContent.svelte";
  import LayoutFooter from "./LayoutFooter.svelte";

  interface Props {
    header?: boolean;
    sider?: boolean;
    content?: boolean;
    footer?: boolean;
    siderWidth?: number;
    hasSider?: boolean;
  }

  let { header = false, sider = false, content = true, footer = false, siderWidth, hasSider }: Props = $props();

  const layoutArgs = $derived(hasSider !== undefined ? { hasSider } : {});
  const siderArgs = $derived(siderWidth !== undefined ? { width: siderWidth } : {});
</script>

<Layout {...layoutArgs}>
  {#if header}<LayoutHeader>页头</LayoutHeader>{/if}
  {#if sider}<LayoutSider {...siderArgs}>侧栏</LayoutSider>{/if}
  {#if content}<LayoutContent>{sider ? "内容" : "纯内容"}</LayoutContent>{/if}
  {#if footer}<LayoutFooter>页脚</LayoutFooter>{/if}
</Layout>
