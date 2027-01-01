<script lang="ts">
  /** 测试夹具：Banner（children / action 经 snippet 传入，可选插槽按「传/不传」分支） */
  import Banner from "./Banner.svelte";
  import type { BannerVariant } from "./Banner.svelte";

  interface Props {
    variant?: BannerVariant;
    text?: string;
    closable?: boolean;
    onClose?: () => void;
    storageKey?: string;
    urgent?: boolean;
    /** 传了渲染「查看详情」操作按钮 */
    withAction?: boolean;
  }

  let { variant, text = "常规通知", closable, onClose, storageKey, urgent, withAction }: Props = $props();

  const args = $derived({
    ...(variant !== undefined ? { variant } : {}),
    ...(closable !== undefined ? { closable } : {}),
    ...(onClose !== undefined ? { onClose } : {}),
    ...(storageKey !== undefined ? { storageKey } : {}),
    ...(urgent !== undefined ? { urgent } : {}),
  });
</script>

{#if withAction}
  <Banner {...args}>
    {text}
    {#snippet action()}
      <button type="button">查看详情</button>
    {/snippet}
  </Banner>
{:else}
  <Banner {...args}>{text}</Banner>
{/if}
