<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Dropdown, Button, Icon } from "../../src/index";

  const code1 = `<Dropdown arrow>\n  {#snippet trigger(open, toggle)}\n    <Button aria-expanded={open} onclick={toggle}>更多操作</Button>\n  {/snippet}\n  items={[\n    { key: "share", label: "分享" },\n    { key: "rename", label: "重命名" },\n    { key: "del", label: "删除", danger: true },\n  ]}\n</Dropdown>`;
  const code2 = `<Dropdown arrow>\n  {#snippet trigger(open, toggle)}\n    <Button variant="ghost" aria-expanded={open} onclick={toggle}>画卷操作</Button>\n  {/snippet}\n  items={[\n    { key: "share", label: "分享", icon: iconShare },\n    { key: "rename", label: "重命名", icon: iconRename },\n    { key: "del", label: "删除", icon: iconDelete, danger: true },\n  ]}\n</Dropdown>`;
</script>

{#snippet iconShare()}<Icon name="right" />{/snippet}
{#snippet iconRename()}<Icon name="edit" />{/snippet}
{#snippet iconDelete()}<Icon name="close" />{/snippet}

<Demo title="基本用法" {code1}>
  <Dropdown
    arrow
    items={[
      { key: "share", label: "分享" },
      { key: "rename", label: "重命名" },
      { key: "del", label: "删除", danger: true },
    ]}
  >
    {#snippet trigger(open, toggle)}
      <Button aria-expanded={open} onclick={toggle}>更多操作</Button>
    {/snippet}
  </Dropdown>
</Demo>

<Demo title="带图标菜单项" description="icon 为 snippet：在顶层声明后按项注入（参照 Pagination 的做法）。" {code2}>
  <Dropdown
    arrow
    items={[
      { key: "share", label: "分享", icon: iconShare },
      { key: "rename", label: "重命名", icon: iconRename },
      { key: "del", label: "删除", icon: iconDelete, danger: true },
    ]}
  >
    {#snippet trigger(open, toggle)}
      <Button variant="ghost" aria-expanded={open} onclick={toggle}>画卷操作</Button>
    {/snippet}
  </Dropdown>
</Demo>
