<script lang="ts">
  /** 测试夹具：Row + Col 组合 */
  import Row from "./Row.svelte";
  import Col from "./Col.svelte";
  import type { RowGutter } from "./Row.svelte";
  import type { ColSpan, ColOffset } from "./Col.svelte";

  interface ColSpec {
    text: string;
    span?: ColSpan;
    offset?: ColOffset;
    xs?: ColSpan;
    sm?: ColSpan;
    md?: ColSpan;
    lg?: ColSpan;
  }

  interface Props {
    cols?: ColSpec[];
    gutter?: RowGutter | number | [number, number];
  }

  let { cols = [{ text: "整行" }], gutter }: Props = $props();

  const rowArgs = $derived(gutter !== undefined ? { gutter } : {});
</script>

<Row {...rowArgs}>
  {#each cols as c (c.text)}
    <Col span={c.span} offset={c.offset} xs={c.xs} sm={c.sm} md={c.md} lg={c.lg}>{c.text}</Col>
  {/each}
</Row>
