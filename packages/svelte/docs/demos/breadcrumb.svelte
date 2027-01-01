<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Breadcrumb } from "../../src/index";

  const code1 = `<Breadcrumb items={[\n  { title: "藏画", onClick: () => undefined },\n  { title: "宋", onClick: () => undefined },\n  { title: "范宽", onClick: () => undefined },\n  { title: "溪山行旅" },   // 最后一级：当前页\n]} />`;
  const code2 = `<Breadcrumb collapseAfter={3} items={[/* 6 级 */]} />`;
</script>

<Demo title="基本用法" {code1}>
  <Breadcrumb
    items={[
      { title: "藏画", onClick: () => undefined },
      { title: "宋", onClick: () => undefined },
      { title: "范宽", onClick: () => undefined },
      { title: "溪山行旅" },
    ]}
  />
</Demo>

<Demo title="折叠" description="超过 collapseAfter（默认 4）级时折叠中间层级。" {code2}>
  <Breadcrumb
    collapseAfter={3}
    items={[
      { title: "藏画", onClick: () => undefined },
      { title: "宋代", onClick: () => undefined },
      { title: "山水", onClick: () => undefined },
      { title: "范宽", onClick: () => undefined },
      { title: "北宋", onClick: () => undefined },
      { title: "溪山行旅" },
    ]}
  />
</Demo>
