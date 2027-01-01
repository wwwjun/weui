<script setup lang="ts">
/**
 * 演示容器：画布实时渲染 + 底栏切换源码。
 * demo.render() 返回 VNode；用函数式组件包装挂载，每次渲染时调用。
 */
import { ref } from "vue";
import CodeBlock from "./CodeBlock.vue";
import type { DemoDef } from "../types";

const props = defineProps<{ demo: DemoDef }>();

const showCode = ref(false);
const demoRender = () => props.demo.render();
</script>

<template>
  <article class="doc-demo">
    <h3 style="margin: var(--space-md) var(--space-lg) 0">{{ props.demo.title }}</h3>
    <p
      v-if="props.demo.description"
      style="margin: var(--space-xs) var(--space-lg) 0; color: var(--color-text-muted); font-size: var(--text-sm)"
    >
      {{ props.demo.description }}
    </p>
    <div class="doc-demo-canvas" style="margin-top: var(--space-md)">
      <component :is="demoRender" />
    </div>
    <div class="doc-demo-footer">
      <button type="button" class="doc-demo-toggle" @click="showCode = !showCode">
        {{ showCode ? "收起源码" : "查看源码" }}
      </button>
    </div>
    <CodeBlock v-if="showCode" :code="props.demo.code" />
  </article>
</template>
