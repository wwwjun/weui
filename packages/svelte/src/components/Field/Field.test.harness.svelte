<script lang="ts">
  /** 测试夹具：Field（真实走 useFieldA11y 生成 ids） */
  import Field, { useFieldA11y } from "./Field.svelte";

  interface Props {
    htmlFor?: string;
    error?: string;
    helperText?: string;
    count?: { value: number; max: number };
  }

  let { htmlFor = "f-name", error, helperText, count }: Props = $props();

  const uid = $props.id();
  const ids = $derived(useFieldA11y({ error, helperText, over: count ? count.value > count.max : false, uid }));
</script>

<div data-error-id={ids.errorId}>
  <Field {htmlFor} ids={ids} label="用户名" required {error} {helperText} {count}>
    <input id={htmlFor} />
  </Field>
</div>
