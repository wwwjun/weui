<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Drawer, Button, Paragraph } from "../../src/index";

  const code1 = `<Drawer bind:open={open} title="画卷清单">\n  {#snippet footer()}<Button variant="primary" onclick={() => (open = false)}>完成</Button>{/snippet}\n  <Paragraph>共 12 卷，其中 3 卷待修复。</Paragraph>\n</Drawer>`;

  let open = $state(false);
  let box = $state<HTMLDivElement>();
</script>

<Demo title="基本用法" description="demo 用 container 在画布内从右侧滑入，不遮盖文档页。" {code1}>
  <div class="doc-overlay-box" bind:this={box}>
    <Button onclick={() => (open = true)}>打开侧栏</Button>
    <p>抽屉从画布右侧滑入（container），不遮盖文档页。</p>
    {#if box}
      <Drawer container={() => box} bind:open title="画卷清单">
        {#snippet footer()}
          <Button variant="primary" onclick={() => (open = false)}>完成</Button>
        {/snippet}
        <Paragraph>共 12 卷，其中 3 卷待修复。</Paragraph>
      </Drawer>
    {/if}
  </div>
</Demo>
