<script lang="ts">
  /** 测试夹具：Popconfirm（trigger 是 snippet，须经 harness 传入） */
  import Popconfirm from "./Popconfirm.svelte";

  interface Props {
    title: string;
    description?: string;
    danger?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    onConfirm?: () => void;
    onCancel?: () => void;
    triggerText?: string;
  }

  let { title, description, danger, open, defaultOpen, onOpenChange, onConfirm, onCancel, triggerText = "操作" }: Props = $props();

  const args = $derived({
    title,
    ...(description !== undefined ? { description } : {}),
    ...(danger !== undefined ? { danger } : {}),
    ...(open !== undefined ? { open } : {}),
    ...(defaultOpen !== undefined ? { defaultOpen } : {}),
    ...(onOpenChange !== undefined ? { onOpenChange } : {}),
    ...(onConfirm !== undefined ? { onConfirm } : {}),
    ...(onCancel !== undefined ? { onCancel } : {}),
  });
</script>

<Popconfirm {...args}>
  {#snippet trigger(open, toggle)}
    <button type="button" aria-expanded={open} onclick={toggle}>{triggerText}</button>
  {/snippet}
</Popconfirm>
