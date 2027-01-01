<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Select } from "../../src/index";

  const options = [
    { value: "shan", label: "山水画" },
    { value: "hua", label: "花鸟册" },
    { value: "ren", label: "人物卷" },
    { value: "mo", label: "墨竹" },
  ];

  const code1 = `<Select options={options} defaultValue={["shan"]} label="画类" />\n<Select options={options} multiple defaultValue={["shan", "hua"]} label="多选" />`;
</script>

<Demo title="单选与多选" {code1}>
  <Select options={options} defaultValue={["shan"]} label="画类" />
  <Select options={options} multiple defaultValue={["shan", "hua"]} label="多选" />
</Demo>
