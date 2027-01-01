<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Notification, Button } from "../../src/index";

  const code1 = `<Notification\n  defaultOpen\n  type="success"\n  title="画卷已生成"\n  content="点击查看详情。"\n  duration={5000}\n/>`;

  let box = $state<HTMLDivElement>();
  let showKey = $state(0);
  let showType = $state<"success" | "danger">("success");
</script>

<Demo title="基本用法" description="点击按钮在右上角弹出通知；多次点击可堆叠。" {code1}>
  <div class="doc-overlay-box" bind:this={box}>
    <div style="display: flex; gap: var(--space-sm); flex-wrap: wrap">
      <Button variant="ghost" onclick={() => { showType = "success"; showKey += 1; }}>成功通知</Button>
      <Button variant="danger" onclick={() => { showType = "danger"; showKey += 1; }}>错误通知</Button>
    </div>
    <p>通知堆叠在画布右上角（container），多次点击可堆叠。</p>
    {#if box && showKey > 0}
      <Notification
        key={showKey}
        defaultOpen
        container={() => box}
        type={showType}
        title={showType === "success" ? "画卷已生成" : "生成失败"}
        content={showType === "success" ? "点击查看详情。" : "网络超时，请稍后重试。"}
        duration={5000}
      />
    {/if}
  </div>
</Demo>
