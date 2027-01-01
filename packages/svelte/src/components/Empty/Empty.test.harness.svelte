<script lang="ts">
  /** 测试夹具：Empty */
  import Empty from "./Empty.svelte";
  import Button from "../Button/Button.svelte";
  import type { EmptyScene } from "./Empty.svelte";

  interface Props {
    scene?: EmptyScene;
    title?: string;
    description?: string;
    /** 主操作按钮文字；不传则不渲染操作 */
    actionLabel?: string;
  }

  let { scene, title, description, actionLabel }: Props = $props();

  const args = $derived(scene !== undefined ? { scene } : {});

  /** 空 snippet 会被判为「已传」而覆盖默认文案，按 title / description / action 是否传入分 8 种组合 */
  const hasAction = $derived(actionLabel !== undefined);
  const hasTitle = $derived(title !== undefined);
  const hasDesc = $derived(description !== undefined);
</script>

{#if hasAction && hasTitle && hasDesc}
  <Empty {...args}>
    {#snippet title()}{title}{/snippet}
    {#snippet description()}{description}{/snippet}
    {#snippet action()}<Button variant="primary">{actionLabel}</Button>{/snippet}
  </Empty>
{:else if hasAction && hasTitle}
  <Empty {...args}>
    {#snippet title()}{title}{/snippet}
    {#snippet action()}<Button variant="primary">{actionLabel}</Button>{/snippet}
  </Empty>
{:else if hasAction && hasDesc}
  <Empty {...args}>
    {#snippet description()}{description}{/snippet}
    {#snippet action()}<Button variant="primary">{actionLabel}</Button>{/snippet}
  </Empty>
{:else if hasAction}
  <Empty {...args}>
    {#snippet action()}<Button variant="primary">{actionLabel}</Button>{/snippet}
  </Empty>
{:else if hasTitle && hasDesc}
  <Empty {...args}>
    {#snippet title()}{title}{/snippet}
    {#snippet description()}{description}{/snippet}
  </Empty>
{:else if hasTitle}
  <Empty {...args}>
    {#snippet title()}{title}{/snippet}
  </Empty>
{:else if hasDesc}
  <Empty {...args}>
    {#snippet description()}{description}{/snippet}
  </Empty>
{:else}
  <Empty {...args}></Empty>
{/if}
