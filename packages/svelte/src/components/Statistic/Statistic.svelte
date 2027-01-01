<script module lang="ts">
  import type { Snippet } from "svelte";

  export type StatisticContent = string | number | Snippet;

  export interface StatisticProps extends Record<string, unknown> {
    title?: StatisticContent;
    /** 数值；传 number 时按 precision 格式化 */
    value?: StatisticContent;
    /** 数值小数位（value 为 number 时生效） */
    precision?: number;
    /** 单位 / 后缀 */
    suffix?: StatisticContent;
    /** 趋势方向；趋势必须带「上升 / 下降」文字 */
    trend?: "up" | "down";
    /** 趋势文字，缺省按方向取「上升 / 下降」 */
    trendText?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /** Statistic · 数值 28 等宽；趋势必须带「上升 / 下降」文字，不只靠颜色与箭头 */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let { title, value, precision, suffix, trend, trendText, class: className }: StatisticProps = $props();

  const shown = $derived(
    typeof value === "number" && precision !== undefined ? value.toFixed(precision) : value,
  );
  const defaultTrendText = $derived(trend === "up" ? "上升" : trend === "down" ? "下降" : undefined);
</script>

<div class={cx("ax-statistic", className)}>
  {#if title !== undefined}
    <div class="ax-statistic__title">
      {#if typeof title === "string" || typeof title === "number"}{title}{:else}{@render title()}{/if}
    </div>
  {/if}
  <div class="ax-statistic__row">
    <span class="ax-statistic__value">
      {#if shown === undefined}{:else if typeof shown === "string" || typeof shown === "number"}{shown}{:else}{@render shown()}{/if}
    </span>
    {#if suffix !== undefined}
      <span class="ax-statistic__suffix">
        {#if typeof suffix === "string" || typeof suffix === "number"}{suffix}{:else}{@render suffix()}{/if}
      </span>
    {/if}
    {#if trend !== undefined}
      <span class="ax-statistic__trend">
        <Icon name={trend === "up" ? "up" : "down"} size="sm" />
        {trendText ?? defaultTrendText}
      </span>
    {/if}
  </div>
</div>
