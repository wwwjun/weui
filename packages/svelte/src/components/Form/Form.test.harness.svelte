<script lang="ts">
  /** 测试夹具：Form（模拟带 aria-invalid 的字段，验证校验流程） */
  import Form from "./Form.svelte";
  import FormGroup from "./FormGroup.svelte";

  interface Props {
    validate?: (values: Record<string, string>) => Record<string, string>;
    onSubmit?: (values: Record<string, string>) => void;
    onInvalidSubmit?: (errors: Record<string, string>) => void;
    twoColumns?: boolean;
    legend?: string | false;
    /** 传了渲染 FormGroup 分组 */
    groupTitle?: string;
    /** 题名字段的错误文案 */
    titleError?: string;
  }

  let { validate, onSubmit, onInvalidSubmit, twoColumns, legend, groupTitle, titleError }: Props = $props();

  const args = $derived({
    ...(validate !== undefined ? { validate } : {}),
    ...(onSubmit !== undefined ? { onSubmit } : {}),
    ...(onInvalidSubmit !== undefined ? { onInvalidSubmit } : {}),
    ...(twoColumns !== undefined ? { twoColumns } : {}),
    ...(legend !== undefined ? { legend } : {}),
  });
</script>

<Form {...args}>
  {#if groupTitle !== undefined}
    <FormGroup title={groupTitle}>
      <div class="ax-field">
        <label for="silk">锦缎</label>
        <input id="silk" name="silk" />
      </div>
    </FormGroup>
  {/if}
  <div class="ax-field">
    <label for="title">题名</label>
    <input id="title" name="title" aria-invalid={titleError !== undefined ? "true" : undefined} />
    {#if titleError !== undefined}<p role="alert">{titleError}</p>{/if}
  </div>
  <button type="submit">提交</button>
</Form>
