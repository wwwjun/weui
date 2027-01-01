<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Popconfirm, Button } from "../../src/index";

  const code1 = `<Popconfirm\n  title="确定删除？" description="删除后不可恢复。"\n  danger onConfirm={() => undefined}\n>\n  {#snippet trigger(open, toggle)}\n    <Button variant="danger" aria-expanded={open} onclick={toggle}>删除画卷</Button>\n  {/snippet}\n</Popconfirm>`;
</script>

<Demo title="危险确认" {code1}>
  <Popconfirm
    title="确定删除？"
    description="删除后不可恢复。"
    danger
    onConfirm={() => undefined}
  >
    {#snippet trigger(open, toggle)}
      <Button variant="danger" aria-expanded={open} onclick={toggle}>删除画卷</Button>
    {/snippet}
  </Popconfirm>
</Demo>
