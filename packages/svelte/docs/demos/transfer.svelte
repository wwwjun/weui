<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Transfer } from "../../src/index";

  const code1 = `<Transfer\n  data={[\n    { key: "shan", title: "山水" },\n    { key: "hua", title: "花鸟" },\n    { key: "ren", title: "人物" },\n    { key: "mo", title: "墨竹" },\n  ]}\n  defaultTargetKeys={["mo"]}\n/>`;
</script>

<Demo title="基本用法" {code1}>
  <Transfer
    data={[
      { key: "shan", title: "山水" },
      { key: "hua", title: "花鸟" },
      { key: "ren", title: "人物" },
      { key: "mo", title: "墨竹" },
    ]}
    defaultTargetKeys={["mo"]}
  />
</Demo>
