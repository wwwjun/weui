<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Paragraph } from "../../src/index";

  const code1 = `<!-- ids 由库内 useFieldA11y 生成，保证 aria-describedby 指向一致 -->\n<Field htmlFor="my-input" label="题名" required error="请填写题名" ids={ids} />`;
</script>

<Demo title="说明" description="一般场景直接使用带 label 的 Input / Textarea；Field 供自定义控件接入同一套 a11y 关联。" {code1}>
  <Paragraph size="sm">
    Field 通常在封装自定义控件时使用；日常表单直接使用 Input / Textarea / InputNumber 的内置字段关联。
  </Paragraph>
</Demo>
