<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { List } from "../../src/index";

  const code1 = `<List items={[\n  { key: "1", title: "溪山行旅图", description: "北宋 · 范宽", extra: <Tag variant="soft">在展</Tag> },\n  { key: "2", title: "早春图", description: "北宋 · 郭熙", actions: [{ key: "a", label: "详情" }] },\n  { key: "3", title: "千里江山图", description: "北宋 · 王希孟", actions: [{ key: "a", label: "下架", danger: true }, { key: "b", label: "详情" }] },\n]} />`;
</script>

<Demo title="基本用法" {code1} block>
  <div style="width: 100%; max-width: 480px">
    <List
      items={[
        { key: "1", title: "溪山行旅图", description: "北宋 · 范宽", extra: "在展" },
        { key: "2", title: "早春图", description: "北宋 · 郭熙", actions: [{ key: "a", label: "详情" }] },
        { key: "3", title: "千里江山图", description: "北宋 · 王希孟", actions: [{ key: "a", label: "下架", danger: true }, { key: "b", label: "详情" }] },
      ]}
    />
  </div>
</Demo>
