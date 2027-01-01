<script lang="ts">
  /** 测试夹具：Switch */
  import Switch from "./Switch.svelte";

  interface Props {
    text?: string;
    onText?: string;
    offText?: string;
    checked?: boolean;
    disabled?: boolean;
    onchange?: (event: Event) => void;
  }

  let { text = "邮件通知", onText, offText, checked, disabled, onchange }: Props = $props();

  const passthrough = $derived({
    ...(onText !== undefined ? { onText } : {}),
    ...(offText !== undefined ? { offText } : {}),
    ...(checked !== undefined ? { checked } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(onchange !== undefined ? { onchange } : {}),
  });
</script>

<Switch {...passthrough}>{text}</Switch>
