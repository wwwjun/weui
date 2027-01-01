<script setup lang="ts">
/**
 * 文档站外壳：顶栏（logo / 站点导航 / 主题开关）+ 侧边目录（搜索过滤）+ 内容区。
 * 与 React 版 docs/shell.tsx 同构。
 */
import { computed, ref } from "vue";
import Switch from "../src/components/Switch/Switch.vue";
import { applyTheme, getTheme } from "../src/index";
import { categories, componentMeta } from "./registry";

defineProps<{ route: string }>();

const dark = ref(getTheme() === "dark");

function onTheme(value: boolean | undefined) {
  dark.value = value === true;
  applyTheme(value ? "dark" : "light");
}

const query = ref("");
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return categories
    .map((cat) => ({
      ...cat,
      components: q
        ? cat.components.filter(
            (id) => id.toLowerCase().includes(q) || (componentMeta[id]?.subtitle ?? "").includes(query.value.trim()),
          )
        : cat.components,
    }))
    .filter((cat) => cat.components.length > 0);
});
</script>

<template>
  <header class="doc-header">
    <a class="doc-logo" href="#/">
      WeUI Vue <small>宋代美学 · Vue3 组件库</small>
    </a>
    <nav class="doc-nav" aria-label="站点导航">
      <a href="#/" :class="route === '' ? 'is-active' : ''">指南</a>
      <a href="#/components" :class="route.startsWith('components') ? 'is-active' : ''">组件</a>
    </nav>
    <div class="doc-header-right">
      <a class="doc-github" href="https://github.com/wwwjun/WeUI-vue" target="_blank" rel="noreferrer">GitHub</a>
      <Switch :model-value="dark" @update:model-value="onTheme">深色</Switch>
    </div>
  </header>
  <div class="doc-body">
    <nav class="doc-sidebar" aria-label="文档目录">
      <div class="doc-menu-search">
        <input v-model="query" type="search" placeholder="搜索组件…" aria-label="搜索组件" />
      </div>
      <ul class="doc-menu">
        <li><a href="#/" :class="route === '' ? 'is-active' : ''">介绍</a></li>
        <li><a href="#/quick-start" :class="route === 'quick-start' ? 'is-active' : ''">快速上手</a></li>
        <li><a href="#/theming" :class="route === 'theming' ? 'is-active' : ''">主题定制</a></li>
        <li><a href="#/components" :class="route === 'components' ? 'is-active' : ''">组件总览</a></li>
      </ul>
      <template v-for="cat in filtered" :key="cat.id">
        <div class="doc-menu-group">
          <span class="doc-menu-group-title">{{ cat.title }}</span>
        </div>
        <ul class="doc-menu">
          <li v-for="id in cat.components" :key="id">
            <a :href="`#/components/${id}`" :class="route === `components/${id}` ? 'is-active' : ''">
              <span>{{ componentMeta[id]?.title || id }}</span>
              <span class="doc-menu-zh">{{ componentMeta[id]?.subtitle }}</span>
            </a>
          </li>
        </ul>
      </template>
    </nav>
    <main class="doc-main">
      <div class="doc-content"><slot /></div>
    </main>
  </div>
</template>
