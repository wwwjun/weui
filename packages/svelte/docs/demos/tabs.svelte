<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Tabs } from "../../src/index";

  const tabItems = [
    { key: "shan", label: "山水", content: "以山为主体的绘画门类。" },
    { key: "hua", label: "花鸟", content: "以花卉禽鸟为主题的绘画门类。" },
    { key: "ren", label: "人物", disabled: true },
  ];

  const code1 = `<Tabs\n  items={[\n    { key: "shan", label: "山水", content: "以山为主体的绘画门类。" },\n    { key: "hua", label: "花鸟", content: "以花卉禽鸟为主题的绘画门类。" },\n    { key: "ren", label: "人物", disabled: true },\n  ]}\n/>`;
  const code2 = `<Tabs items={[{ key: "shan", label: "山水" }, { key: "hua", label: "花鸟" }]} defaultActiveKey="shan" />`;
</script>

<Demo title="带内容面板" {code1} block>
  <div style="width: 100%">
    <Tabs items={tabItems} />
  </div>
</Demo>

<Demo title="仅页签条" description="不传 content 时只渲染页签条，配合受控 activeKey 自己接管面板。" {code2}>
  <Tabs items={[{ key: "shan", label: "山水" }, { key: "hua", label: "花鸟" }]} defaultActiveKey="shan" />
</Demo>
