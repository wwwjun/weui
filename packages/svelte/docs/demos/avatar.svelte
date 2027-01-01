<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Avatar, AvatarGroup } from "../../src/index";

  const code1 = `<Avatar>苏</Avatar>\n<Avatar src="/missing.png" alt="佚名">佚</Avatar>\n<Avatar size="lg" status="success">东</Avatar>\n<AvatarGroup max={3}>\n  <Avatar>米芾</Avatar>\n  <Avatar>赵佶</Avatar>\n  <Avatar>黄庭坚</Avatar>\n  <Avatar>蔡襄</Avatar>\n</AvatarGroup>`;
</script>

<Demo title="基本用法" {code1}>
  <Avatar>苏</Avatar>
  <Avatar src="/missing.png" alt="佚名">佚</Avatar>
  <Avatar size="lg" status="success">东</Avatar>
  <AvatarGroup max={3}>
    <Avatar>米芾</Avatar>
    <Avatar>赵佶</Avatar>
    <Avatar>黄庭坚</Avatar>
    <Avatar>蔡襄</Avatar>
  </AvatarGroup>
</Demo>
