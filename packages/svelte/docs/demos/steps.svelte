<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Steps } from "../../src/index";

  const code1 = `<Steps current={1} items={[\n  { key: "1", title: "除尘" },\n  { key: "2", title: "揭裱" },\n  { key: "3", title: "全色" },\n  { key: "4", title: "装轴" },\n]} />`;
  const code2 = `<Steps direction="vertical" items={[\n  { key: "1", title: "除尘", description: "已完成" },\n  { key: "2", title: "揭裱", status: "error", description: "绢丝断裂，需重新评估" },\n  { key: "3", title: "全色" },\n]} />`;
</script>

<Demo title="基本用法" {code1} block>
  <div style="width: 100%">
    <Steps
      current={1}
      items={[
        { key: "1", title: "除尘" },
        { key: "2", title: "揭裱" },
        { key: "3", title: "全色" },
        { key: "4", title: "装轴" },
      ]}
    />
  </div>
</Demo>

<Demo title="错误步与纵向" {code2} block>
  <div style="width: 100%">
    <Steps
      direction="vertical"
      items={[
        { key: "1", title: "除尘", description: "已完成" },
        { key: "2", title: "揭裱", status: "error", description: "绢丝断裂，需重新评估" },
        { key: "3", title: "全色" },
      ]}
    />
  </div>
</Demo>
