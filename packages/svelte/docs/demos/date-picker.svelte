<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { DatePicker } from "../../src/index";

  const code1 = `<DatePicker defaultValue="2026-01-15" />`;
  const code2 = `<DatePicker allowClear defaultValue="2026-01-15" onChange={(d) => console.log(d)} />`;
  const code3 = `<DatePicker\n  defaultValue="2026-01-15"\n  disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6}\n/>`;
  const code4 = `<DatePicker defaultValue="2026-01-15" events={["2026-01-08", "2026-01-22"]} />\n<DatePicker disabled placeholder="不可用" />`;
</script>

<Demo title="基本用法" {code1}>
  <DatePicker defaultValue="2026-01-15" />
</Demo>

<Demo title="允许清空" description="allowClear：有值时悬停出现清空按钮，清空后 onChange 回调空串。" {code2}>
  <DatePicker allowClear defaultValue="2026-01-15" />
</Demo>

<Demo title="禁用日期" description="disabledDate 返回 true 的日期不可选（示例禁用所有周末）。" {code3}>
  <DatePicker
    defaultValue="2026-01-15"
    disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6}
  />
</Demo>

<Demo title="事件标注与禁用状态" description="events 在面板月历上标注日期；disabled 整体禁用。" {code4}>
  <DatePicker defaultValue="2026-01-15" events={["2026-01-08", "2026-01-22"]} />
  <DatePicker disabled placeholder="不可用" />
</Demo>
