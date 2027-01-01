<script setup lang="ts">
/** 组件总览：按分类的卡片网格 */
import { categories, componentMeta } from "../registry";
</script>

<template>
  <h1>组件总览</h1>
  <p class="doc-lead">
    78 个导出组件，与 React 版完全同源，按 WeUI-skill 规范包的 58 类组件契约组织
    （部分页面包含多个导出，如 Typography 与 FloatButton）。
  </p>
  <template v-for="cat in categories" :key="cat.id">
    <section>
      <h2 style="padding: 0">{{ cat.title }}</h2>
      <ul class="doc-overview-grid">
        <li v-for="id in cat.components" :key="id">
          <a :href="`#/components/${id}`">
            <strong>{{ componentMeta[id]?.title || id }}</strong>
            <span>{{ componentMeta[id]?.subtitle }}</span>
          </a>
        </li>
      </ul>
    </section>
  </template>
</template>
