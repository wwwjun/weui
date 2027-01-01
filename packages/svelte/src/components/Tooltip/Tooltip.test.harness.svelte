<script lang="ts">
  /** 测试夹具：Tooltip（children 是 snippet，须经 harness 传入） */
  import Tooltip from "./Tooltip.svelte";
  import type { Placement } from "../_overlay";

  interface Props {
    title: string;
    placement?: Placement;
    /** 传了渲染按钮触发器 */
    textButton?: string;
    /** 传了渲染纯文本触发器（自带 tabindex） */
    plainText?: string;
  }

  let { title, placement, textButton, plainText }: Props = $props();

  const args = $derived(placement !== undefined ? { placement } : {});
</script>

{#if textButton !== undefined}
  <Tooltip {...args} {title}>
    {#snippet children(triggerArgs)}
      <button type="button" {...triggerArgs}>{textButton}</button>
    {/snippet}
  </Tooltip>
{:else}
  <Tooltip {...args} {title}>
    {#snippet children(triggerArgs)}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <span tabindex={0} {...triggerArgs}>{plainText}</span>
    {/snippet}
  </Tooltip>
{/if}
