<script lang="ts">
  /** 测试夹具：Tag 各形态 */
  import Tag from "./Tag.svelte";

  interface Props {
    text?: string;
    variant?: "outline" | "soft" | "solid";
    count?: number;
    closable?: boolean;
    closeLabel?: string;
    selectable?: boolean;
    pressed?: boolean;
    defaultPressed?: boolean;
    disabled?: boolean;
    onclose?: (event: MouseEvent) => void;
    onPressedChange?: (pressed: boolean, event: MouseEvent) => void;
  }

  let {
    text = "标签",
    variant,
    count,
    closable,
    closeLabel,
    selectable,
    pressed,
    defaultPressed,
    disabled,
    onclose,
    onPressedChange,
  }: Props = $props();

  const passthrough = $derived({
    ...(variant !== undefined ? { variant } : {}),
    ...(count !== undefined ? { count } : {}),
    ...(closable !== undefined ? { closable } : {}),
    ...(closeLabel !== undefined ? { closeLabel } : {}),
    ...(selectable !== undefined ? { selectable } : {}),
    ...(pressed !== undefined ? { pressed } : {}),
    ...(defaultPressed !== undefined ? { defaultPressed } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(onclose !== undefined ? { onclose } : {}),
    ...(onPressedChange !== undefined ? { onPressedChange } : {}),
  });
</script>

<Tag {...passthrough}>{text}</Tag>
