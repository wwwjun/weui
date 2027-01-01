<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { TimePicker } from "../../src/index";

  const code1 = `<TimePicker defaultValue="09:30" />\n<TimePicker minuteStep={15} placeholder="每 15 分钟" />`;
</script>

<Demo title="基本用法" {code1}>
  <TimePicker defaultValue="09:30" />
  <TimePicker minuteStep={15} placeholder="每 15 分钟" />
</Demo>
