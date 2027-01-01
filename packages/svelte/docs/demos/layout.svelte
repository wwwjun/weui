<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Layout, LayoutHeader, LayoutSider, LayoutContent, LayoutFooter, Space, Text, Row, Col } from "../../src/index";

  const code1 = `<Layout style="min-height: 320px">\n  <LayoutHeader>页头：站名 + 导航</LayoutHeader>\n  <Layout hasSider>\n    <LayoutSider width={148}>侧栏：筛选菜单</LayoutSider>\n    <LayoutContent>内容区</LayoutContent>\n  </Layout>\n  <LayoutFooter>页脚</LayoutFooter>\n</Layout>`;
  const code2 = `<Layout>\n  <LayoutHeader>页头</LayoutHeader>\n  <LayoutContent>内容区</LayoutContent>\n  <LayoutFooter>页脚</LayoutFooter>\n</Layout>`;
</script>

{#snippet menuItem(label: string, active = false)}
  <span
    style={active
      ? "font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--color-action)"
      : "font-size: var(--text-sm); color: var(--color-text-muted)"}
  >
    {label}
  </span>
{/snippet}

{#snippet cell(label: string)}
  <div style="background: var(--color-surface-muted); padding: var(--space-sm); text-align: center; font-size: var(--text-sm)">{label}</div>
{/snippet}

<Demo title="经典骨架（含侧栏）" description="Header / Sider / Content / Footer；Sider 子级自动切换为横向骨架，窄屏侧栏回到内容上方。Svelte 版四个分区是独立导出（LayoutHeader 等），横向骨架用嵌套 Layout 显式 hasSider 声明。" {code1} block>
  <div style="border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; background: var(--color-surface); width: 100%">
    <Layout style="min-height: 320px">
      <LayoutHeader style="display: flex; align-items: center; justify-content: space-between; padding: 0 var(--space-lg); min-height: 52px; border-bottom: var(--border-thin) solid var(--color-border)">
        <span style="font-family: var(--font-heading); font-size: var(--text-md); font-weight: var(--weight-medium); letter-spacing: 0.08em">
          画库
        </span>
        <Space size="md">
          {#snippet split()}·{/snippet}
          <Text size="sm" type="muted">馆藏</Text>
          <Text size="sm" type="muted">展讯</Text>
          <Text size="sm" type="muted">考据</Text>
        </Space>
      </LayoutHeader>
      <Layout hasSider>
        <LayoutSider width={148} style="padding: var(--space-md); background: var(--color-surface-muted)">
          <Space direction="vertical" size="sm">
            {@render menuItem("全部", true)}
            {@render menuItem("山水")}
            {@render menuItem("花鸟")}
            {@render menuItem("人物")}
            {@render menuItem("书法")}
          </Space>
        </LayoutSider>
        <LayoutContent style="padding: var(--space-lg)">
          <div style="margin-bottom: var(--space-xs); font-family: var(--font-heading); font-size: var(--text-md); font-weight: var(--weight-medium)">
            宋人山水十二景
          </div>
          <div style="font-size: var(--text-sm); color: var(--color-text-muted); line-height: var(--leading-normal); max-width: 46em">
            佚名，绢本设色。此卷分十二段，写江南四季晨昏之景，笔墨温润。
          </div>
          <Row gutter="md">
            <Col span={6}>{@render cell("题跋")}</Col>
            <Col span={6}>{@render cell("鉴藏印")}</Col>
            <Col span={6}>{@render cell("装裱")}</Col>
            <Col span={6}>{@render cell("递藏")}</Col>
          </Row>
        </LayoutContent>
      </Layout>
      <LayoutFooter style="padding: var(--space-xs) var(--space-lg); border-top: var(--border-thin) solid var(--color-border); font-size: var(--text-xs); color: var(--color-text-muted)">
        画库 · 藏品编目示例
      </LayoutFooter>
    </Layout>
  </div>
</Demo>

<Demo title="上下结构（无侧栏）" description="不渲染 Sider 时保持纵向骨架，Content 自动撑满剩余高度。" {code2} block>
  <div style="border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; background: var(--color-surface); width: 100%">
    <Layout style="min-height: 200px">
      <LayoutHeader style="display: flex; align-items: center; padding: 0 var(--space-lg); min-height: 52px; border-bottom: var(--border-thin) solid var(--color-border)">
        <span style="font-family: var(--font-heading); font-size: var(--text-md); font-weight: var(--weight-medium); letter-spacing: 0.08em">
          展讯
        </span>
      </LayoutHeader>
      <LayoutContent style="padding: var(--space-lg); display: grid; gap: var(--space-sm); align-content: start">
        {@render cell("雪景寒林 · 即日起展出")}
        {@render cell("溪山行旅 · 下月移展")}
      </LayoutContent>
      <LayoutFooter style="padding: var(--space-xs) var(--space-lg); border-top: var(--border-thin) solid var(--color-border); font-size: var(--text-xs); color: var(--color-text-muted)">
        展讯 · 排期示例
      </LayoutFooter>
    </Layout>
  </div>
</Demo>
