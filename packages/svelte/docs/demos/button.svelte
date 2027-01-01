<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Button, Icon } from "../../src/index";

  const code1 = `<Button variant="primary">保存</Button>\n<Button>取消</Button>\n<Button variant="ghost">文字按钮</Button>\n<Button variant="danger">删除</Button>\n<Button dashed>添加一项</Button>`;
  const code2 = `<Button size="sm">小</Button>\n<Button size="md">中</Button>\n<Button size="lg">大</Button>\n<Button loading>提交中</Button>\n<Button variant="primary" disabled>已禁用</Button>\n<Button aria-label="搜索">\n  {#snippet icon()}<Icon name="search" size="sm" />{/snippet}\n</Button>`;
</script>

<Demo title="按钮类型" {code1}>
  <Button variant="primary">保存</Button>
  <Button>取消</Button>
  <Button variant="ghost">文字按钮</Button>
  <Button variant="danger">删除</Button>
  <Button dashed>添加一项</Button>
</Demo>

<Demo title="尺寸与状态" description="sm 32 / md 40 / lg 48；加载态保留原宽并设置 aria-busy；disabled 不响应点击。" {code2}>
  <Button size="sm">小</Button>
  <Button size="md">中</Button>
  <Button size="lg">大</Button>
  <Button loading>提交中</Button>
  <Button variant="primary" disabled>已禁用</Button>
  <Button aria-label="搜索">
    {#snippet icon()}<Icon name="search" size="sm" />{/snippet}
  </Button>
</Demo>
