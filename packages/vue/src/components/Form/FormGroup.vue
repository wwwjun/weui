<script setup lang="ts">
/** Form 分组：分组间距 32（大于字段间距 20） */
import { cx } from "../../utils";

export interface FormGroupProps {
  title?: string;
}

defineOptions({ inheritAttrs: false });
const props = defineProps<FormGroupProps>();
</script>

<template>
  <section :class="cx('ax-form__group', $attrs.class as string)">
    <p v-if="props.title !== undefined" class="ax-form__group-title">{{ props.title }}</p>
    <slot />
  </section>
</template>
