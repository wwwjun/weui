<script lang="ts">
  /** 测试夹具：Popover（trigger 是 snippet，须经 harness 传入） */
  import Popover from "./Popover.svelte";

  interface Props {
    content: string;
    title?: string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    triggerText?: string;
  }

  let { content, title, open, defaultOpen, onOpenChange, triggerText = "更多" }: Props = $props();

  const args = $derived({
    content,
    ...(title !== undefined ? { title } : {}),
    ...(open !== undefined ? { open } : {}),
    ...(defaultOpen !== undefined ? { defaultOpen } : {}),
    ...(onOpenChange !== undefined ? { onOpenChange } : {}),
  });
</script>

<Popover {...args}>
  {#snippet trigger(triggerArgs)}
    <button
      type="button"
      aria-expanded={triggerArgs.open}
      aria-haspopup={triggerArgs.haspopup}
      aria-controls={triggerArgs.controls}
      onclick={triggerArgs.toggle}
    >
      {triggerText}
    </button>
  {/snippet}
</Popover>
