<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Space, Text } from "../../src/index";

  const code1 = `<Space size="md">\n  {#snippet split()}·{/snippet}\n  <Text size="sm">竖排</Text>\n  <Text size="sm">横排</Text>\n  <Text size="sm">带分隔</Text>\n</Space>\n<Space size={[16, 8]} wrap>\n  <Text size="sm">水平 16</Text>\n  <Text size="sm">垂直 8</Text>\n</Space>\n<Space direction="vertical" size="sm" align="start">\n  <Text size="sm">第一行（start 对齐）</Text>\n  <Text size="sm">第二行</Text>\n</Space>`;
</script>

<Demo title="方向 / 换行 / 分隔 / 对齐" {code1}>
  <Space size="md">
    {#snippet split()}·{/snippet}
    <Text size="sm">竖排</Text>
    <Text size="sm">横排</Text>
    <Text size="sm">带分隔</Text>
  </Space>
  <Space size={[16, 8]} wrap>
    <Text size="sm">水平 16</Text>
    <Text size="sm">垂直 8</Text>
    <Text size="sm">换行排布</Text>
  </Space>
  <Space direction="vertical" size="sm" align="start">
    <Text size="sm">第一行（start 对齐）</Text>
    <Text size="sm">第二行</Text>
  </Space>
</Demo>
