<script setup lang="ts">
/**
 * Kbd · 键帽：1px 边、0 圆角、等宽 12px。
 */
import { cx } from "../../utils";
</script>

<template>
  <kbd :class="cx('ax-kbd', $attrs.class as string)"><slot /></kbd>
</template>
