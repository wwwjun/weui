<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Calendar } from "../../src/index";

  const code1 = `<Calendar defaultValue="2026-01-15" events={["2026-01-20"]} />`;
</script>

<Demo title="基本用法" description="disabledDate 返回 true 的日期可读、不可选。" {code1}>
  <Calendar defaultValue="2026-01-15" events={["2026-01-20"]} />
</Demo>
