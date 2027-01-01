<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Modal, Button, Paragraph } from "../../src/index";

  const code1 = `<Modal bind:open={open} title="题跋考证">\n  {#snippet footer()}<Button onclick={() => (open = false)}>关闭</Button>{/snippet}\n  <Paragraph>此卷经明人重裱，原签已失。</Paragraph>\n</Modal>\n<Modal bind:open={confirm} title="删除画卷？" confirm danger okText="删除" onOk={() => (confirm = false)}>\n  <Paragraph>删除后不可恢复。</Paragraph>\n</Modal>`;

  let open = $state(false);
  let confirm = $state(false);
  let box = $state<HTMLDivElement>();
</script>

<Demo title="普通与确认形态" description="Esc / 遮罩点击 / 关闭按钮三路径都会走 onCancel；demo 用 container 在画布内渲染，不锁页面滚动。" {code1}>
  <div class="doc-overlay-box" bind:this={box}>
    <Button onclick={() => (open = true)}>打开对话框</Button>
    <Button variant="ghost" onclick={() => (confirm = true)}>确认形态</Button>
    <p>遮罩与面板只在画布内（container），不锁页面滚动。</p>
    {#if box}
      <Modal
        container={() => box}
        bind:open
        title="题跋考证"
      >
        {#snippet footer()}
          <Button onclick={() => (open = false)}>关闭</Button>
        {/snippet}
        <Paragraph>此卷经明人重裱，原签已失。</Paragraph>
      </Modal>
      <Modal
        container={() => box}
        bind:open={confirm}
        title="删除画卷？"
        confirm
        danger
        okText="删除"
        onOk={() => (confirm = false)}
      >
        <Paragraph>删除后不可恢复。</Paragraph>
      </Modal>
    {/if}
  </div>
</Demo>
