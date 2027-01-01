<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Statistic } from "../../src/index";

  const code1 = `<Statistic title="馆藏宋画" value={1287} />\n<Statistic title="同比新增" value={3.2} precision={1} suffix="%" trend="up" />\n<Statistic title="待修复" value={23} trend="down" trendText="较上月减少" />`;
</script>

<Demo title="数值与趋势" {code1}>
  <Statistic title="馆藏宋画" value={1287} />
  <Statistic title="同比新增" value={3.2} precision={1} suffix="%" trend="up" />
  <Statistic title="待修复" value={23} trend="down" trendText="较上月减少" />
</Demo>
