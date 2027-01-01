<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Input, Icon } from "../../src/index";

  const code1 = `<Input label="姓名" placeholder="请输入姓名" helperText="4 到 20 个字符" />\n<Input label="邮箱" error="请输入有效的邮箱地址" defaultValue="a@b" />\n<Input label="简介" showCount maxLength={10} placeholder="最多 10 字" />`;
  const code2 = `<Input placeholder="搜索画作">\n  {#snippet prefix()}<Icon name="search" size="sm" />{/snippet}\n</Input>\n<Input variant="contained" placeholder="方框形态">\n  {#snippet prefix()}<Icon name="search" size="sm" />{/snippet}\n</Input>`;
</script>

<Demo title="表单场景" {code1} block>
  <div class="doc-demo-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: var(--space-md); width: 100%">
    <Input label="姓名" placeholder="请输入姓名" helperText="4 到 20 个字符" />
    <Input label="邮箱" error="请输入有效的邮箱地址" defaultValue="a@b" />
    <Input label="简介" showCount maxLength={10} placeholder="最多 10 字" />
  </div>
</Demo>

<Demo title="前缀与后缀" description="prefix 前置图标、suffix 后置内容，两种形态均可用；图标尺寸随控件三档缩放。" {code2} block>
  <div style="display: grid; gap: var(--space-md); width: 100%">
    <Input placeholder="搜索画作">
      {#snippet prefix()}<Icon name="search" size="sm" />{/snippet}
    </Input>
    <Input variant="contained" placeholder="方框形态">
      {#snippet prefix()}<Icon name="search" size="sm" />{/snippet}
    </Input>
  </div>
</Demo>
