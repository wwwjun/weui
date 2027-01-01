<script setup lang="ts">
/**
 * 文档站外壳：顶栏（logo / 站点切换下拉 / 主题开关）+ 侧边目录（搜索过滤，唯一导航）+ 内容区。
 * 与 React 版 docs/shell.tsx 同构。
 */
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import Switch from "../src/components/Switch/Switch.vue";
import { applyTheme, getTheme } from "../src/index";
import { categories, componentMeta } from "./registry";

const props = defineProps<{ route: string }>();

const SITES = [
  { id: "hub", name: "生态总览", desc: "规范包与全部站点入口" },
  { id: "react", name: "WeUI React", desc: "React 组件库文档" },
  { id: "vue", name: "WeUI Vue", desc: "Vue 3 组件库文档" },
  { id: "svelte", name: "WeUI Svelte", desc: "Svelte 5 组件库文档" },
  { id: "core", name: "WeUI Core", desc: "核心层 · 13 个纯逻辑模块" },
  { id: "styles", name: "WeUI Styles", desc: "样式单一来源与实时预览" },
] as const;

type SiteId = (typeof SITES)[number]["id"];

/** 切换到其它站点；在三个组件库之间切换时保留当前路由（同一组件页 / 指南页） */
function siteHref(id: SiteId) {
  if (id === "hub") return "../";
  if (id === "vue") return props.route ? `#/${props.route}` : "#/";
  const hash = props.route && (id === "react" || id === "svelte") ? `#/${props.route}` : "";
  return `../${id}/${hash}`;
}

const switcherOpen = ref(false);
const switcherEl = ref<HTMLElement | null>(null);

function onDocPointerDown(event: MouseEvent) {
  if (switcherOpen.value && switcherEl.value && !switcherEl.value.contains(event.target as Node)) {
    switcherOpen.value = false;
  }
}
function onDocKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") switcherOpen.value = false;
}
onMounted(() => {
  document.addEventListener("mousedown", onDocPointerDown);
  document.addEventListener("keydown", onDocKeyDown);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocPointerDown);
  document.removeEventListener("keydown", onDocKeyDown);
});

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
    <div class="doc-header-right">
      <div class="doc-switcher" ref="switcherEl">
        <button
          type="button"
          class="doc-switcher-btn"
          aria-haspopup="menu"
          :aria-expanded="switcherOpen"
          aria-label="切换站点"
          @click="switcherOpen = !switcherOpen"
        >
          站点<span class="doc-switcher-caret" aria-hidden="true">▾</span>
        </button>
        <div v-if="switcherOpen" class="doc-switcher-menu" role="menu" aria-label="切换站点">
          <a
            v-for="site in SITES"
            :key="site.id"
            role="menuitem"
            :href="siteHref(site.id)"
            class="doc-switcher-item"
            :class="{ 'is-current': site.id === 'vue' }"
            :aria-current="site.id === 'vue' ? 'page' : undefined"
            @click="switcherOpen = false"
          >
            <span class="doc-switcher-name">
              {{ site.name }}
              <span v-if="site.id === 'vue'" class="doc-switcher-flag">当前</span>
            </span>
            <span class="doc-switcher-desc">{{ site.desc }}</span>
          </a>
        </div>
      </div>
      <a class="doc-github" href="https://github.com/wwwjun/weui" target="_blank" rel="noreferrer">GitHub</a>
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
