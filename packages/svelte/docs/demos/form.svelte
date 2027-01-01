<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Form, FormGroup, Input, InputNumber, Button } from "../../src/index";

  const code1 = `<Form\n  validate={(v) => (v.title ? {} : { title: "请填写题名" })}\n  onSubmit={(v) => console.log(v)}\n>\n  <FormGroup title="画卷登记">\n    <Input label="题名" id="doc-title" name="title" required />\n    <InputNumber label="年代" id="doc-year" name="year" />\n  </FormGroup>\n  <Button variant="primary" type="submit">提交</Button>\n</Form>`;
</script>

<Demo title="校验提交" description="validate 返回以控件 id/name 为键的错误表；未通过时自动滚动并聚焦首个错误控件。" {code1} block>
  <div style="width: 100%; max-width: 420px">
    <Form
      validate={(v): Record<string, string> => (v.title ? {} : { title: "请填写题名" })}
      onSubmit={() => undefined}
    >
      <FormGroup title="画卷登记">
        <Input label="题名" id="doc-title" name="title" required />
        <InputNumber label="年代" id="doc-year" name="year" />
      </FormGroup>
      <Button variant="primary" type="submit">提交</Button>
    </Form>
  </div>
</Demo>
