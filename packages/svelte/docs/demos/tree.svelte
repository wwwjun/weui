<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Tree } from "../../src/index";

  const treeData = [
    { key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
    { key: "yuan", title: "元代" },
  ];

  const code1 = `<Tree data={treeData} defaultExpandedKeys={["song"]} checkable defaultCheckedKeys={["fan"]} />`;
  const code2 = `<Tree data={treeData} defaultSelectedKey="fan" />`;
</script>

<Demo title="勾选模式" {code1}>
  <Tree data={treeData} defaultExpandedKeys={["song"]} checkable defaultCheckedKeys={["fan"]} />
</Demo>

<Demo title="单选模式" {code2}>
  <Tree data={treeData} defaultSelectedKey="fan" />
</Demo>
