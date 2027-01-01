<script setup lang="ts">
/**
 * Tabs · 文字页签 + 1px action 底线；未选 text-muted；切换只做底线位移 220ms。
 * 左右键在页签间漫游（roving tabindex），Home / End 跳首尾。
 * items[].content 只支持字符串；复杂面板用 #panel-<key> 具名插槽。
 */
import { computed, ref, useId } from "vue";
import { cx } from "../../utils";
import { useRovingFocus } from "../_hooks";

export interface TabItem {
  key: string;
  /** 页签文字 */
  label: string;
  disabled?: boolean;
  /** 页签对应面板（字符串）；不传则只渲染页签条，可用 #panel-<key> 插槽替代 */
  content?: string;
}

export interface TabsProps {
  items: TabItem[];
  /** 非受控初始页签 key；缺省取第一项 */
  defaultActiveKey?: string;
}

const props = defineProps<TabsProps>();
const model = defineModel<string | undefined>("activeKey");

const emit = defineEmits<{ change: [key: string] }>();

const inner = ref<string | undefined>(props.defaultActiveKey ?? props.items[0]?.key);
const current = computed(() => model.value ?? inner.value);
const baseId = useId();

const hasPanels = computed(() => props.items.some((item) => item.content !== undefined));

const roving = useRovingFocus({
  itemSelector: "[role='tab']",
  orientation: "horizontal",
  onMove: (_index, item) => {
    const key = item.getAttribute("data-key");
    if (key) select(key);
  },
});

function select(key: string) {
  if (model.value === undefined || model.value === null) inner.value = key;
  else model.value = key;
  emit("change", key);
}
</script>

<template>
  <section :class="cx('ax-tabs', $attrs.class as string)">
    <div role="tablist" class="ax-tabs__list" @keydown="roving.onKeyDown">
      <button
        v-for="item in props.items"
        :key="item.key"
        type="button"
        role="tab"
        :data-key="item.key"
        :id="`${baseId}-tab-${item.key}`"
        :aria-selected="item.key === current"
        :aria-controls="item.content !== undefined ? `${baseId}-panel-${item.key}` : undefined"
        :tabindex="item.key === current ? 0 : -1"
        :class="cx('ax-tabs__tab', item.key === current && 'is-active')"
        :disabled="item.disabled"
        @click="select(item.key)"
      >
        {{ item.label }}
      </button>
    </div>
    <template v-if="hasPanels">
      <template v-for="item in props.items" :key="item.key">
        <div
          v-if="item.content !== undefined"
          role="tabpanel"
          :id="`${baseId}-panel-${item.key}`"
          :aria-labelledby="`${baseId}-tab-${item.key}`"
          :hidden="item.key !== current"
          tabindex="0"
          class="ax-tabs__panel"
        >
          {{ item.content }}
        </div>
      </template>
    </template>
    <template v-for="item in props.items" :key="`slot-${item.key}`">
      <div
        v-if="$slots[`panel-${item.key}`]"
        role="tabpanel"
        :id="`${baseId}-panel-${item.key}`"
        :aria-labelledby="`${baseId}-tab-${item.key}`"
        :hidden="item.key !== current"
        tabindex="0"
        class="ax-tabs__panel"
      >
        <component :is="$slots[`panel-${item.key}`]" />
      </div>
    </template>
  </section>
</template>
