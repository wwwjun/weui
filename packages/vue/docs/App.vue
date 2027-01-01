<script setup lang="ts">
/** 文档站路由出口：按 hash 路径切换页面 */
import { useHashRoute } from "./router";
import Shell from "./shell.vue";
import HomePage from "./pages/Home.vue";
import QuickStartPage from "./pages/QuickStart.vue";
import ThemingPage from "./pages/Theming.vue";
import ComponentsOverviewPage from "./pages/ComponentsOverview.vue";
import ComponentPage from "./pages/ComponentPage.vue";

const route = useHashRoute();
const componentId = () => route.value.slice("components/".length);
</script>

<template>
  <Shell :route="route">
    <ComponentPage v-if="route.startsWith('components/')" :id="componentId()" />
    <QuickStartPage v-else-if="route === 'quick-start'" />
    <ThemingPage v-else-if="route === 'theming'" />
    <ComponentsOverviewPage v-else-if="route === 'components'" />
    <HomePage v-else />
  </Shell>
</template>
