<script setup lang="ts">
/**
 * Mark · 标记文字：action 色 + 1px 底线。
 */
import { cx } from "../../utils";
</script>

<template>
  <mark :class="cx('ax-typography--mark', $attrs.class as string)"><slot /></mark>
</template>
