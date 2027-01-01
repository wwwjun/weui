<script lang="ts">
  /** 测试夹具：Dropdown（trigger 是 snippet，须经 harness 传入） */
  import Dropdown from "./Dropdown.svelte";
  import type { DropdownItem } from "./Dropdown.svelte";
  import type { Placement } from "../_overlay";

  interface Props {
    items: DropdownItem[];
    onSelect?: (key: string) => void;
    defaultOpen?: boolean;
    arrow?: boolean;
    triggerText?: string;
    placement?: Placement;
  }

  let { items, onSelect, defaultOpen, arrow, triggerText = "操作", placement }: Props = $props();

  const args = $derived({
    items,
    ...(onSelect !== undefined ? { onSelect } : {}),
    ...(defaultOpen !== undefined ? { defaultOpen } : {}),
    ...(arrow !== undefined ? { arrow } : {}),
    ...(placement !== undefined ? { placement } : {}),
  });
</script>

<Dropdown {...args}>
  {#snippet trigger(open, toggle)}
    <button type="button" aria-haspopup="menu" aria-expanded={open} onclick={toggle}>{triggerText}</button>
  {/snippet}
</Dropdown>
