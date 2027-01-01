<script lang="ts">
  /** 测试夹具：Divider（children 仅在有文字时传入，保证「无文字」分支可达） */
  import Divider from "./Divider.svelte";

  interface Props {
    orientation?: "horizontal" | "vertical";
    dashed?: boolean;
    text?: string;
  }

  let { orientation, dashed, text }: Props = $props();

  const passthrough = $derived({
    ...(orientation !== undefined ? { orientation } : {}),
    ...(dashed !== undefined ? { dashed } : {}),
  });
</script>

{#if text !== undefined}
  <Divider {...passthrough}>{text}</Divider>
{:else}
  <Divider {...passthrough} />
{/if}
