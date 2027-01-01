<script setup lang="ts">
/**
 * Search：下划线或方框输入 + 线描放大镜 + 清除按钮；防抖；空结果行内提示。
 * v-model:value 受控/非受控两用。
 */
import { computed, onBeforeUnmount, ref, useAttrs } from "vue";
import Input from "../Input/Input.vue";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";

export interface SearchProps {
  /** 防抖搜索回调（Enter 立即触发；输入变化按 debounce 延迟触发，默认 300ms） */
  onSearch?: (value: string) => void;
  /** 防抖毫秒，默认 300；传 0 关闭防抖 */
  debounce?: number;
  /** underline（默认，表单）/ contained（容器内的搜索、筛选、工具条） */
  variant?: "underline" | "contained";
  placeholder?: string;
  /** 空结果行内提示：输入非空且提供本属性时显示 */
  emptyText?: string;
  disabled?: boolean;
  ariaLabel?: string;
  /** 非受控初始值 */
  defaultValue?: string;
}

const props = withDefaults(defineProps<SearchProps>(), { debounce: 300, variant: "underline", disabled: false });
const attrs = useAttrs();

const emit = defineEmits<{ change: [value: string] }>();

const model = defineModel<string>("value");
const inner = ref(props.defaultValue ?? "");
const current = computed(() => model.value ?? inner.value);

let timer: number | null = null;
const clearTimer = () => {
  if (timer !== null) {
    window.clearTimeout(timer);
    timer = null;
  }
};
onBeforeUnmount(clearTimer);

function update(next: string) {
  if (model.value === undefined) inner.value = next;
  else model.value = next;
  emit("change", next);
  if (props.onSearch) {
    clearTimer();
    if (props.debounce > 0) {
      timer = window.setTimeout(() => {
        timer = null;
        props.onSearch?.(next);
      }, props.debounce);
    } else {
      props.onSearch?.(next);
    }
  }
}

function clear() {
  update("");
  props.onSearch?.("");
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Enter" && props.onSearch) {
    event.preventDefault();
    clearTimer();
    props.onSearch((event.currentTarget as HTMLInputElement).value);
  }
}
</script>

<template>
  <span :class="cx('ax-search', attrs.class as string)">
    <Input
      :model-value="current"
      type="search"
      :variant="props.variant"
      :disabled="props.disabled"
      :placeholder="props.placeholder"
      :aria-label="props.ariaLabel"
      @update:model-value="(v: string | undefined) => update(v ?? '')"
      @keydown="onKeyDown"
    >
      <template #prefix><Icon name="search" size="sm" /></template>
      <template v-if="current" #suffix>
        <button type="button" class="ax-search__clear" aria-label="清除" @click="clear">
          <Icon name="close" size="sm" />
        </button>
      </template>
    </Input>
    <span v-if="props.emptyText !== undefined && current" class="ax-search__empty" role="status">
      {{ props.emptyText }}
    </span>
  </span>
</template>
