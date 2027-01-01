<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Card, Button, Paragraph, Text } from "../../src/index";

  const code1 = `<Card>\n  {#snippet title()}雪景寒林{/snippet}\n  {#snippet actions()}\n    <Button size="sm" variant="ghost">收藏</Button>\n    <Button size="sm">查看</Button>\n  {/snippet}\n  <Paragraph size="sm">传范宽作，绢本，设色。</Paragraph>\n</Card>`;
  const code2 = `<Card>\n  {#snippet title()}溪山行旅{/snippet}\n  {#snippet cover()}\n    <!-- 任意内容：顶部 16:9 通栏 -->\n    <svg viewBox="0 0 320 180" style="display: block; width: 100%; height: 100%" aria-hidden="true">…</svg>\n  {/snippet}\n  {#snippet actions()}\n    <Button size="sm" variant="ghost">收藏</Button>\n    <Button size="sm">查看</Button>\n  {/snippet}\n  <Paragraph size="sm">传范宽作，绢本，墨笔。</Paragraph>\n</Card>`;
  const code3 = `<Card actionsLayout="equal">\n  {#snippet title()}溪山行旅{/snippet}\n  {#snippet extra()}<Text size="xs" type="muted">北宋</Text>{/snippet}\n  {#snippet actions()}\n    <Button size="sm" variant="ghost">收藏</Button>\n    <Button size="sm" variant="ghost">分享</Button>\n    <Button size="sm">查看</Button>\n  {/snippet}\n  <Paragraph size="sm">传范宽作，绢本，墨笔。</Paragraph>\n</Card>`;
</script>

{#snippet cardActions()}
  <Button size="sm" variant="ghost">收藏</Button>
  <Button size="sm">查看</Button>
{/snippet}

<Demo title="基本用法" {code1}>
  <div style="width: 320px">
    <Card>
      {#snippet title()}雪景寒林{/snippet}
      {#snippet actions()}{@render cardActions()}{/snippet}
      <Paragraph size="sm">传范宽作，绢本，设色。</Paragraph>
    </Card>
  </div>
</Demo>

<Demo title="带封面" description="cover 接受任意内容（img / 图形皆可），顶部 16:9 通栏展示。" {code2}>
  <div style="width: 320px">
    <Card>
      {#snippet title()}溪山行旅{/snippet}
      {#snippet cover()}
        <svg viewBox="0 0 320 180" style="display: block; width: 100%; height: 100%" aria-hidden="true">
          <rect width="320" height="180" fill="var(--color-surface-muted)"></rect>
          <path d="M0 132 L64 76 L112 118 L168 52 L236 112 L320 84 L320 180 L0 180 Z" fill="var(--color-border-strong)" opacity="0.4"></path>
          <path d="M36 180 L104 108 L168 158 L224 96 L320 146 L320 180 Z" fill="var(--color-border-strong)" opacity="0.75"></path>
        </svg>
      {/snippet}
      {#snippet actions()}{@render cardActions()}{/snippet}
      <Paragraph size="sm">传范宽作，绢本，墨笔。</Paragraph>
    </Card>
  </div>
</Demo>

<Demo title="标题行 extra 与操作行布局" description="extra 放标题行右侧；actionsLayout 支持 start（左对齐）/ between（两端）/ equal（均分带竖线分隔）。" {code3} block>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-md); width: 100%; max-width: 640px">
    <Card actionsLayout="equal">
      {#snippet title()}溪山行旅{/snippet}
      {#snippet extra()}<Text size="xs" type="muted">北宋</Text>{/snippet}
      {#snippet actions()}
        <Button size="sm" variant="ghost">收藏</Button>
        <Button size="sm" variant="ghost">分享</Button>
        <Button size="sm">查看</Button>
      {/snippet}
      <Paragraph size="sm">传范宽作，绢本，墨笔。</Paragraph>
    </Card>
    <Card actionsLayout="between">
      {#snippet title()}雪景寒林{/snippet}
      {#snippet extra()}<Text size="xs" type="muted">馆藏</Text>{/snippet}
      {#snippet actions()}
        <Button size="sm" variant="ghost">收藏</Button>
        <Button size="sm">查看</Button>
      {/snippet}
      <Paragraph size="sm">传范宽作，绢本，设色。</Paragraph>
    </Card>
  </div>
</Demo>
