<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { CheckGroup, Checkbox, Radio } from "../../src/index";

  const code1 = `<CheckGroup label="兴趣爱好">\n  <Checkbox defaultChecked>书法</Checkbox>\n  <Checkbox indeterminate>绘画</Checkbox>\n  <Checkbox>篆刻</Checkbox>\n  <Checkbox disabled>已停用</Checkbox>\n</CheckGroup>`;
  const code2 = `<CheckGroup label="装裱形式">\n  <Radio name="mount" defaultChecked>立轴</Radio>\n  <Radio name="mount">手卷</Radio>\n  <Radio name="mount" disabled>册页</Radio>\n</CheckGroup>`;
</script>

<Demo title="Checkbox 组" description="indeterminate 半选通过原生属性暴露给辅助技术（读作 mixed）。" {code1}>
  <CheckGroup label="兴趣爱好">
    <Checkbox defaultChecked>书法</Checkbox>
    <Checkbox indeterminate>绘画</Checkbox>
    <Checkbox>篆刻</Checkbox>
    <Checkbox disabled>已停用</Checkbox>
  </CheckGroup>
</Demo>

<Demo title="Radio 组" {code2}>
  <CheckGroup label="装裱形式">
    <Radio name="mount" defaultChecked>立轴</Radio>
    <Radio name="mount">手卷</Radio>
    <Radio name="mount" disabled>册页</Radio>
  </CheckGroup>
</Demo>
