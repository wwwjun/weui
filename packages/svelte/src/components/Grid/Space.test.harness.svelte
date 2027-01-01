<script lang="ts">
  /** 测试夹具：Space（items 以 span 渲染，可选 split 分隔） */
  import Space from "./Space.svelte";
  import type { SpaceSize, SpaceDirection, SpaceAlign } from "./Space.svelte";

  interface Props {
    items?: string[];
    size?: SpaceSize | number | [number, number];
    direction?: SpaceDirection;
    wrap?: boolean;
    align?: SpaceAlign;
    withSplit?: boolean;
  }

  let { items = ["甲", "乙"], size, direction, wrap, align, withSplit = false }: Props = $props();

  const args = $derived({
    ...(size !== undefined ? { size } : {}),
    ...(direction !== undefined ? { direction } : {}),
    ...(wrap !== undefined ? { wrap } : {}),
    ...(align !== undefined ? { align } : {}),
  });
</script>

{#snippet dot()}<span>·</span>{/snippet}

{#if withSplit}
  <Space {...args} split={dot}>
    {#each items as t}<span>{t}</span>{/each}
  </Space>
{:else}
  <Space {...args}>
    {#each items as t}<span>{t}</span>{/each}
  </Space>
{/if}
