<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Cascader } from "../../src/index";

  const options = [
    { key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
    { key: "yuan", title: "元代", children: [{ key: "ni", title: "倪瓒" }] },
  ];

  const code1 = `<Cascader options={options} />`;
</script>

<Demo title="基本用法" {code1}>
  <Cascader options={options} />
</Demo>
