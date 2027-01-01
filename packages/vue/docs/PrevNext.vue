<script setup lang="ts">
/** 组件页底部的上一页 / 下一页（与 React 版 PrevNext 同构） */
import { computed } from "vue";
import { allComponentIds, componentMeta } from "./registry";

const props = defineProps<{ currentId: string }>();

const index = computed(() => allComponentIds.indexOf(props.currentId));
const prev = computed(() => (index.value > 0 ? allComponentIds[index.value - 1] : null));
const next = computed(() =>
  index.value >= 0 && index.value < allComponentIds.length - 1 ? allComponentIds[index.value + 1] : null,
);
const name = (id: string) => componentMeta[id]?.title || id;
</script>

<template>
  <div v-if="index >= 0" class="doc-prev-next">
    <a v-if="prev" :href="`#/components/${prev}`">← {{ name(prev) }}</a>
    <span v-else />
    <a v-if="next" :href="`#/components/${next}`" style="text-align: right">{{ name(next) }} →</a>
    <span v-else />
  </div>
</template>
