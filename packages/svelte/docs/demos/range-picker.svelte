<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { DateRangePicker } from "../../src/index";

  const code1 = `<DateRangePicker defaultValue={["2026-01-05", "2026-01-18"]} />`;
  const code2 = `<DateRangePicker allowClear defaultValue={["2026-01-05", "2026-01-18"]}\n  disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6} />`;
  const code3 = `<DateRangePicker disabled placeholder={["开始日期", "结束日期"]} />`;
</script>

<Demo title="基本用法" {code1}>
  <DateRangePicker defaultValue={["2026-01-05", "2026-01-18"]} />
</Demo>

<Demo title="允许清空与禁用日期" description="allowClear 悬停显示清空按钮；disabledDate 禁用周末。" {code2}>
  <DateRangePicker
    allowClear
    defaultValue={["2026-01-05", "2026-01-18"]}
    disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6}
  />
</Demo>

<Demo title="禁用状态" {code3}>
  <DateRangePicker disabled placeholder={["开始日期", "结束日期"]} />
</Demo>
