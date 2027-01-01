<script setup lang="ts">
/** 源码块：等宽展示 */
defineProps<{ code: string }>();
</script>

<template>
  <pre class="doc-code"><code>{{ code }}</code></pre>
</template>
