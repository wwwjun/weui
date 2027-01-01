<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Title, Text, Paragraph, Code, Mark, CopyButton, Kbd } from "../../src/index";

  const code1 = `<Title level={2}>溪山行旅图</Title>\n<Text size="sm">范宽，北宋。</Text> <Mark>绢本水墨</Mark>\n<Paragraph ellipsis copyable={{ text: "溪山行旅图 · 范宽" }}>\n  大山堂堂、主峰突兀的北宋全景构图。\n</Paragraph>`;
  const code2 = `<Code>font-family: song</Code>\n<Kbd>⌘</Kbd> <Kbd>C</Kbd>\n<CopyButton text="溪山行旅图" />`;
  const code3 = `<Text type="success">正常</Text>\n<Text type="warning">待修复</Text>\n<Text type="danger">已下架</Text>\n<Text type="muted">辅助说明</Text>\n<Text strong>加粗</Text>\n<Text delete>删除线</Text>`;
</script>

<Demo title="标题与正文" {code1} block>
  <div style="width: 100%">
    <Title level={2}>溪山行旅图</Title>
    <Text size="sm">范宽，北宋。</Text>
    <Mark>绢本水墨</Mark>
    <Paragraph ellipsis copyable={{ text: "溪山行旅图 · 范宽" }}>
      大山堂堂、主峰突兀的北宋全景构图，山头作密林点缀，雨点皴法。
    </Paragraph>
  </div>
</Demo>

<Demo title="行内元素" {code2}>
  <Code>font-family: song</Code>
  <Kbd>⌘</Kbd>
  <Kbd>C</Kbd>
  <CopyButton text="溪山行旅图" />
</Demo>

<Demo title="语义色与文字修饰" {code3}>
  <Text type="success">正常</Text>
  <Text type="warning">待修复</Text>
  <Text type="danger">已下架</Text>
  <Text type="muted">辅助说明</Text>
  <Text strong>加粗</Text>
  <Text delete>删除线</Text>
</Demo>
