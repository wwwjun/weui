<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Anchor } from "../../src/index";

  const code1 = `<Anchor ariaLabel="画卷目录" items={[\n  { key: "a", title: "题跋", href: "#doc-anchor-a" },\n  { key: "b", title: "鉴藏", href: "#doc-anchor-b" },\n  { key: "c", title: "著录", href: "#doc-anchor-c" },\n]} />`;
</script>

<Demo title="滚动联动" description="右侧三个区块滚动时高亮跟随；条目支持二级。" {code1} block>
  <div style="display: flex; gap: var(--space-lg); width: 100%">
    <Anchor
      ariaLabel="画卷目录"
      items={[
        { key: "a", title: "题跋", href: "#doc-anchor-a" },
        { key: "b", title: "鉴藏", href: "#doc-anchor-b" },
        { key: "c", title: "著录", href: "#doc-anchor-c" },
      ]}
    />
    <div style="flex: 1; display: grid; gap: var(--space-md)">
      <div id="doc-anchor-a" style="padding: var(--space-md); border: var(--border-thin) solid var(--color-border); min-height: 96px">题跋：行书十二行</div>
      <div id="doc-anchor-b" style="padding: var(--space-md); border: var(--border-thin) solid var(--color-border); min-height: 96px">鉴藏：项元汴诸印</div>
      <div id="doc-anchor-c" style="padding: var(--space-md); border: var(--border-thin) solid var(--color-border); min-height: 96px">著录：《石渠宝笈》</div>
    </div>
  </div>
</Demo>
