<script lang="ts">
  /** 测试夹具：Alert */
  import Alert from "./Alert.svelte";
  import type { AlertVariant } from "./Alert.svelte";

  interface Props {
    variant?: AlertVariant;
    urgent?: boolean;
    closable?: boolean;
    closeLabel?: string;
    onclose?: () => void;
    title?: string;
    text?: string;
  }

  let { variant, urgent, closable, closeLabel, onclose, title, text = "提示" }: Props = $props();

  const args = $derived({
    ...(variant !== undefined ? { variant } : {}),
    ...(urgent !== undefined ? { urgent } : {}),
    ...(closable !== undefined ? { closable } : {}),
    ...(closeLabel !== undefined ? { closeLabel } : {}),
    ...(onclose !== undefined ? { onclose } : {}),
  });
</script>

{#if title !== undefined}
  <Alert {...args}>{#snippet title()}{title}{/snippet}{text}</Alert>
{:else}
  <Alert {...args}>{text}</Alert>
{/if}
