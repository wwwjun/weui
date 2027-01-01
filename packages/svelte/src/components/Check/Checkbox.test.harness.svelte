<script lang="ts">
  /** 测试夹具：Checkbox */
  import Checkbox from "./Checkbox.svelte";

  interface Props {
    text?: string;
    indeterminate?: boolean;
    disabled?: boolean;
    ariaLabel?: string;
  }

  let { text = "选项", indeterminate, disabled, ariaLabel }: Props = $props();

  const passthrough = $derived({
    ...(indeterminate !== undefined ? { indeterminate } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {}),
  });
</script>

<Checkbox {...passthrough}>{text}</Checkbox>
