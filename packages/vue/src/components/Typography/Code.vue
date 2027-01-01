<script setup lang="ts">
/**
 * Code · 行内代码：等宽 12px + 1px 边 + surface-muted 底。
 */
import { cx } from "../../utils";
</script>

<template>
  <code :class="cx('ax-typography__code', $attrs.class as string)"><slot /></code>
</template>
