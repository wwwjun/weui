<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { TreeSelect } from "../../src/index";

  const treeData = [
    { key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
    { key: "yuan", title: "元代" },
  ];

  const code1 = `<TreeSelect data={treeData} defaultValue="fan" />`;
</script>

<Demo title="基本用法" description="下划线触发器 + 树面板（复用 Tree）；触发器回显祖先路径弱化。" {code1}>
  <TreeSelect data={treeData} defaultValue="fan" />
</Demo>
