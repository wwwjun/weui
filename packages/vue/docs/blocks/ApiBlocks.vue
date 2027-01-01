<script setup lang="ts">
/** API 分组块：小节标题 + 属性表 */
import PropsTable from "./PropsTable.vue";
import type { ApiSection } from "../types";

defineProps<{ sections: ApiSection[] }>();
</script>

<template>
  <template v-for="sec in sections" :key="sec.section">
    <section>
      <h3>{{ sec.section }}</h3>
      <PropsTable :rows="sec.rows" />
    </section>
  </template>
</template>
