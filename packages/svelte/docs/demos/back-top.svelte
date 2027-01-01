<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { BackTop } from "../../src/index";

  const code1 = `let box = $state<HTMLDivElement>();\n\n<div bind:this={box} class="doc-backtop-box">\n  <p>…内容撑出滚动…</p>\n  <BackTop visibilityHeight={80} target={() => box!} />\n</div>`;
  const code2 = `<BackTop visibilityHeight={100} />`;

  let scrollBox = $state<HTMLDivElement>();
</script>

<Demo title="容器内滚动" description="传 target 监听局部滚动容器：在下方框内滚动，按钮出现在框内右下。" {code1}>
  <div class="doc-backtop-wrap">
    <div class="doc-backtop-scroll" bind:this={scrollBox}>
      <p style="margin: 0 0 var(--space-sm)">向下滚动这个方框（约 240px 高、内容 600px+）。</p>
      {#each Array.from({ length: 10 }, (_, i) => i) as i (i)}
        <p style="margin: 0 0 var(--space-sm); color: var(--color-text-muted)">
          第 {i + 1} 段：山水之间，笔墨为舟。滚动超过 80px 后，右下角出现回顶按钮。
        </p>
      {/each}
    </div>
    {#if scrollBox}
      <BackTop visibilityHeight={80} target={() => scrollBox!} />
    {/if}
  </div>
</Demo>

<Demo title="跟随页面滚动" description="默认跟随视口：滚动本页超过 100px 后，出现在视口右下角。" {code2}>
  <div style="height: 120px; display: flex; align-items: center">
    <span style="color: var(--color-text-muted); font-size: var(--text-sm)">滚动本页试试 → 视口右下角</span>
    <BackTop visibilityHeight={100} />
  </div>
</Demo>
