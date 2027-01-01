<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Row, Col } from "../../src/index";

  const code1 = `<Row gutter="md">\n  <Col span={6}>…</Col>\n  <Col span={6}>…</Col>\n</Row>\n<Row gutter="md">\n  <Col span={4}>…</Col>\n  <Col span={8}>…</Col>\n</Row>`;
  const code2 = `<Row gutter="md">\n  <Col span={4} offset={4}>offset 4</Col>\n  <Col span={4}>…</Col>\n</Row>\n<Row gutter="md">\n  <Col xs={12} sm={6} md={4} lg={3}>响应</Col>\n  <Col xs={12} sm={6} md={8} lg={9}>响应</Col>\n</Row>`;
</script>

{#snippet cell(label: string)}
  <div style="background: var(--color-surface-muted); padding: var(--space-sm); text-align: center; font-size: var(--text-sm)">{label}</div>
{/snippet}

<Demo title="12 列布局" {code1} block>
  <div style="width: 100%; display: grid; gap: var(--space-sm)">
    <Row gutter="md">
      <Col span={6}>{@render cell("span 6")}</Col>
      <Col span={6}>{@render cell("span 6")}</Col>
    </Row>
    <Row gutter="md">
      <Col span={4}>{@render cell("span 4")}</Col>
      <Col span={8}>{@render cell("span 8")}</Col>
    </Row>
  </div>
</Demo>

<Demo title="偏移与响应式" description="offset 空出左侧列；xs/sm/md/lg 按 <576 / ≥576 / ≥768 / ≥992 断点覆盖跨列数，窄屏默认堆叠。" {code2} block>
  <div style="width: 100%; display: grid; gap: var(--space-sm)">
    <Row gutter="md">
      <Col span={4} offset={4}>{@render cell("offset 4 + span 4")}</Col>
      <Col span={4}>{@render cell("span 4")}</Col>
    </Row>
    <Row gutter="md">
      <Col xs={12} sm={6} md={4} lg={3}>{@render cell("12/6/4/3")}</Col>
      <Col xs={12} sm={6} md={8} lg={9}>{@render cell("12/6/8/9")}</Col>
    </Row>
  </div>
</Demo>
