<script lang="ts">
  /** 测试夹具：Textarea 各形态 */
  import Textarea from "./Textarea.svelte";

  interface Props {
    label?: string;
    error?: string;
    helperText?: string;
    showCount?: boolean;
    maxLength?: number;
    value?: string;
    ariaLabel?: string;
    onchange?: (event: Event) => void;
  }

  let { label, error, helperText, showCount, maxLength, value, ariaLabel, onchange }: Props = $props();

  const passthrough = $derived({
    ...(label !== undefined ? { label } : {}),
    ...(error !== undefined ? { error } : {}),
    ...(helperText !== undefined ? { helperText } : {}),
    ...(showCount !== undefined ? { showCount } : {}),
    ...(maxLength !== undefined ? { maxLength } : {}),
    ...(value !== undefined ? { value } : {}),
    ...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {}),
    ...(onchange !== undefined ? { onchange } : {}),
  });
</script>

<Textarea {...passthrough} />
