<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Switch } from "../../src/index";

  const code1 = `<Switch defaultChecked>邮件通知</Switch>\n<Switch disabled>已停用</Switch>`;
  const code2 = `<Switch defaultChecked onText="开" offText="关">邮件通知</Switch>\n<Switch onText="开启通知" offText="关闭通知">消息推送</Switch>`;
</script>

<Demo title="基本用法" {code1}>
  <Switch defaultChecked>邮件通知</Switch>
  <Switch disabled>已停用</Switch>
</Demo>

<Demo title="轨道内文字" description="onText / offText 渲染进轨道；轨道宽度自动适应较长一侧文字，长短文案都能放下。" {code2}>
  <Switch defaultChecked onText="开" offText="关">邮件通知</Switch>
  <Switch onText="开启通知" offText="关闭通知">消息推送</Switch>
</Demo>
