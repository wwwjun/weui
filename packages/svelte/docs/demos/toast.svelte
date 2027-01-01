<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Toast, Button } from "../../src/index";

  const code1 = `<Toast defaultOpen type="success" content="已保存到草稿箱" />\n<Toast defaultOpen type="danger" content="保存失败，请重试" />`;
  const code2 = `<Toast position="top" offset={24} content="顶部提示" defaultOpen />\n<Toast position="center" content="屏幕正中" defaultOpen />\n<Toast duration={0} closable content="常驻提示：点击右侧 × 关闭" defaultOpen />`;

  let box = $state<HTMLDivElement>();
  let showKey = $state(0);
  let showType = $state<"success" | "danger" | "warning" | "info">("success");
  let advKey = $state(0);

  const showContent = $derived(
    showType === "success" ? "已保存到草稿箱"
    : showType === "danger" ? "保存失败，请重试"
    : showType === "warning" ? "画卷尺寸超过建议值"
    : "三千年读史，不外功名利禄",
  );
</script>

<Demo title="状态图标" description="type 决定前置图标与颜色：success ✓ / danger ⊗ / warning ⚠ / info ⓘ；点击按钮在底部弹出对应类型。" {code1}>
  <div class="doc-overlay-box" bind:this={box}>
    <div style="display: flex; gap: var(--space-sm); flex-wrap: wrap">
      <Button onclick={() => { showType = "success"; showKey += 1; }}>成功</Button>
      <Button variant="danger" onclick={() => { showType = "danger"; showKey += 1; }}>失败</Button>
      <Button variant="ghost" onclick={() => { showType = "warning"; showKey += 1; }}>警告</Button>
      <Button variant="ghost" onclick={() => { showType = "info"; showKey += 1; }}>提示</Button>
    </div>
    <p>Toast 出现在画布底部居中（container）。</p>
    {#if box && showKey > 0}
      <Toast key={showKey} defaultOpen type={showType} container={() => box} content={showContent} onOpenChange={() => {}} />
    {/if}
  </div>
</Demo>

<Demo title="位置、偏移与常驻" description="三个按钮分别演示顶部（offset 24）/ 屏幕正中 / duration=0 不自动消失（配合 closable 手动关闭）。" {code2}>
  <div class="doc-overlay-box" bind:this={box}>
    <div style="display: flex; gap: var(--space-sm); flex-wrap: wrap">
      <Button variant="ghost" onclick={() => (advKey = 1)}>顶部提示</Button>
      <Button variant="ghost" onclick={() => (advKey = 2)}>画布正中</Button>
      <Button variant="ghost" onclick={() => (advKey = 3)}>不自动消失</Button>
    </div>
    {#if box && advKey > 0}
      <Toast
        key={advKey}
        defaultOpen
        closable
        container={() => box}
        duration={advKey % 3 === 0 ? 0 : 3000}
        position={advKey % 3 === 1 ? "top" : advKey % 3 === 2 ? "center" : "bottom"}
        offset={advKey % 3 === 1 ? 24 : undefined}
        content={advKey % 3 === 0 ? "常驻提示：点击右侧 × 关闭" : "三千年读史，不外功名利禄"}
        onOpenChange={() => {}}
      />
    {/if}
  </div>
</Demo>
