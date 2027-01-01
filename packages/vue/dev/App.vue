<script setup lang="ts">
import { ref } from "vue";
import { Button, Checkbox, CheckGroup, Divider, Input, Link, Radio, Spinner, Switch, Tag, Textarea } from "../src/index";

const name = ref("");
const bio = ref("");
const loved = ref(true);
const picked = ref("");
const enabled = ref(false);
const pressed = ref(false);
const mode = ref<"light" | "dark">("light");

function toggleMode() {
  mode.value = mode.value === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", mode.value);
}
</script>

<template>
  <main class="page">
    <header class="page-head">
      <h1>@weui-skill/vue · 首批组件</h1>
      <Button variant="ghost" @click="toggleMode">切换到{{ mode === "light" ? "深色" : "浅色" }}</Button>
    </header>

    <section class="stack">
      <h2>Button</h2>
      <div class="row">
        <Button>次操作</Button>
        <Button variant="primary">主操作</Button>
        <Button variant="ghost">文字</Button>
        <Button variant="danger">危险</Button>
        <Button variant="primary" loading>提交中</Button>
        <Button dashed>添加</Button>
      </div>

      <h2>Link / Spinner / Divider</h2>
      <div class="row">
        <Link href="#top">正文内链接</Link>
        <Link href="#top" standalone>独立链接</Link>
        <Link href="https://example.com" external>外部链接</Link>
        <Spinner label="加载中" />
        <Spinner size="sm" />
      </div>
      <Divider>或</Divider>

      <h2>输入</h2>
      <Input v-model="name" label="姓名" placeholder="请输入姓名" show-count :max-length="10" />
      <Textarea v-model="bio" label="简介" helper-text="不超过 200 字" :rows="3" />

      <h2>Check / Switch</h2>
      <CheckGroup label="订阅方式">
        <Checkbox v-model="loved">同意条款</Checkbox>
        <Checkbox indeterminate>部分选中</Checkbox>
      </CheckGroup>
      <CheckGroup label="单选">
        <Radio value="a" v-model="picked">选项一</Radio>
        <Radio value="b" v-model="picked">选项二</Radio>
      </CheckGroup>
      <Switch v-model="enabled" on-text="开" off-text="关">通知推送</Switch>

      <h2>Tag</h2>
      <div class="row">
        <Tag>描边</Tag>
        <Tag variant="soft">弱化</Tag>
        <Tag variant="solid">实心</Tag>
        <Tag :count="12" closable>筛选</Tag>
        <Tag selectable v-model:pressed="pressed">可勾选</Tag>
      </div>
    </section>
  </main>
</template>

<style>
body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-body);
}
.page {
  max-width: 720px;
  margin: 0 auto;
  padding: 48px 32px;
}
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.stack > h2 {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  margin: 32px 0 12px;
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
</style>
