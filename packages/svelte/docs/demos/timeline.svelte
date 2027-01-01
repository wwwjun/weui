<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Timeline } from "../../src/index";

  const code1 = `<Timeline items={[\n  { key: "1", title: "1958 年入藏", status: "finish", time: "1958-04" },\n  { key: "2", title: "2024 年修复立项", status: "process", time: "2024-09" },\n  { key: "3", title: "预计 2026 年完成" },\n]} />`;
</script>

<Demo title="基本用法" {code1} block>
  <div style="width: 100%; max-width: 420px">
    <Timeline
      items={[
        { key: "1", title: "1958 年入藏", status: "finish", time: "1958-04" },
        { key: "2", title: "2024 年修复立项", status: "process", time: "2024-09" },
        { key: "3", title: "预计 2026 年完成" },
      ]}
    />
  </div>
</Demo>
