<script setup lang="ts">
/** 组件详情页：标题 + 演示列表 + API 表 + 上一页/下一页 */
import { computed } from "vue";
import Demo from "../blocks/Demo.vue";
import ApiBlocks from "../blocks/ApiBlocks.vue";
import PrevNext from "../PrevNext.vue";
import { componentMeta } from "../registry";
import { docs } from "../content";

const props = defineProps<{ id: string }>();

const doc = computed(() => docs[props.id]);
const meta = computed(() => componentMeta[props.id]);
</script>

<template>
  <template v-if="doc">
    <h1>{{ doc.title }}</h1>
    <p class="doc-lead">{{ doc.subtitle }}{{ doc.description ? ` · ${doc.description}` : "" }}</p>
    <Demo v-for="demo in doc.demos" :key="demo.title" :demo="demo" />
    <h2>API</h2>
    <ApiBlocks :sections="doc.api" />
    <PrevNext :current-id="id" />
  </template>
  <template v-else>
    <h1>{{ meta?.title || id }}</h1>
    <p class="doc-lead">该组件的文档尚未编写。</p>
  </template>
</template>
