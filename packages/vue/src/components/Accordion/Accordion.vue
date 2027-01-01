<script setup lang="ts">
/**
 * Accordion · 标题行高 48，1px 分隔；aria-expanded + aria-controls 关联面板；
 * 默认全部收起；同一时刻至多展开一项。v-model:openKey 受控（null 表示全部收起）。
 */
import { computed, ref, useId } from "vue";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";

export interface AccordionItem {
  key: string;
  title: string;
  content: string;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** 非受控初始展开项 key；缺省全部收起 */
  defaultOpenKey?: string | null;
}

const props = defineProps<AccordionProps>();
/** string | null：null 表示全部收起 */
const model = defineModel<string | null>("openKey");

const emit = defineEmits<{ toggle: [key: string | null] }>();

const inner = ref<string | null>(props.defaultOpenKey ?? null);
const current = computed(() => model.value ?? inner.value);
const baseId = useId();

function toggle(key: string, disabled?: boolean) {
  if (disabled) return;
  const next = current.value === key ? null : key;
  if (model.value === undefined) inner.value = next;
  else model.value = next;
  emit("toggle", next);
}
</script>

<template>
  <div :class="cx('ax-accordion', $attrs.class as string)">
    <div
      v-for="item in props.items"
      :key="item.key"
      :class="cx('ax-accordion__item', item.key === current && 'is-open', item.disabled && 'is-disabled')"
    >
      <h3 class="ax-accordion__heading">
        <button
          type="button"
          class="ax-accordion__trigger"
          :id="`${baseId}-acc-${item.key}`"
          :aria-expanded="!item.disabled && item.key === current"
          :aria-controls="`${baseId}-acc-panel-${item.key}`"
          :disabled="item.disabled"
          @click="toggle(item.key, item.disabled)"
        >
          <span class="ax-accordion__title">{{ item.title }}</span>
          <Icon name="down" size="sm" class="ax-accordion__arrow" />
        </button>
      </h3>
      <div
        role="region"
        :id="`${baseId}-acc-panel-${item.key}`"
        :aria-labelledby="`${baseId}-acc-${item.key}`"
        :hidden="!(!item.disabled && item.key === current)"
        class="ax-accordion__panel"
      >
        {{ item.content }}
      </div>
    </div>
  </div>
</template>
