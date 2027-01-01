<script setup lang="ts">
/**
 * DatePicker：手输 + 自绘月历面板（2px 圆角、1px 边）；今天描边、选中 action 填充。
 * 方向键改值、Enter 确认手输或选中、Esc 关闭；禁用日可读不可选；日历后缀图标，allowClear 悬停清空。
 * v-model 受控/非受控两用；清空回调 onChange("")。
 */
import { computed, ref, useId } from "vue";
import { useFloating } from "../_floating";
import Calendar from "../Calendar/Calendar.vue";
import Icon from "../Icon/Icon.vue";
import { formatDate, parseDate } from "../_date";
import { cx } from "../../utils";
import type { CalendarProps } from "../Calendar/Calendar.vue";

export interface DatePickerProps {
  /** 非受控初始值（yyyy-mm-dd） */
  defaultValue?: string;
  /** 透传给面板 Calendar：事件点日期 */
  events?: CalendarProps["events"];
  /** 返回 true 的日期禁用（可读、不可选），透传给面板 Calendar */
  disabledDate?: CalendarProps["disabledDate"];
  disabled?: boolean;
  /** 有值时悬停显示清空按钮；清空后 draft 为空并回调 onChange("") */
  allowClear?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

const props = withDefaults(defineProps<DatePickerProps>(), {
  defaultValue: undefined,
  events: undefined,
  disabledDate: undefined,
  disabled: false,
  allowClear: false,
  placeholder: "yyyy-mm-dd",
  id: undefined,
  className: undefined,
});

const emit = defineEmits<{ change: [date: string] }>();

const model = defineModel<string>("value");

const ownId = useId();
const inputId = computed(() => props.id ?? `ax-datepicker-${ownId}`);

const inner = ref<string | undefined>(props.defaultValue);
const open = ref(false);
const draft = ref(model.value ?? props.defaultValue ?? "");

const value = computed(() => model.value ?? inner.value);

function setValue(next: string) {
  if (model.value === undefined) inner.value = next === "" ? undefined : next;
  draft.value = next;
  emit("change", next);
}

function commitDraft() {
  const parsed = parseDate(draft.value);
  if (parsed && !props.disabledDate?.(parsed)) setValue(formatDate(parsed));
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === "Enter") {
    event.preventDefault();
    commitDraft();
    open.value = false;
  } else if (event.key === "Escape") {
    open.value = false;
  }
}

function onInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value;
  open.value = true;
}

function tryOpen() {
  // jsdom 会向 disabled 输入框派发 click/focus；真实浏览器不会，此处对齐浏览器行为
  if (!props.disabled) open.value = true;
}

const clearable = computed(() => props.allowClear && !props.disabled && draft.value !== "");

const panelRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLElement | null>(null);

const floating = useFloating({
  open,
  anchor: inputRef,
  panel: panelRef,
  onClose: () => {
    open.value = false;
  },
  placement: "bottom-start",
  layer: "dropdown",
  returnFocus: false,
});
</script>

<template>
  <span :class="cx('ax-datepicker', clearable && 'ax-datepicker--clearable', props.className)">
    <input
      :id="inputId"
      ref="inputRef"
      type="text"
      role="combobox"
      :aria-expanded="open"
      aria-haspopup="grid"
      aria-autocomplete="none"
      class="ax-datepicker__input"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      :value="draft"
      @input="onInput"
      @focus="tryOpen"
      @click="tryOpen"
      @keydown="handleKeyDown"
    />
    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        :data-floating-root="floating.rootId"
        :data-placement="floating.placementAttr"
        :style="floating.panelStyle"
        :class="
          cx(
            'ax-floating',
            'ax-floating--dropdown',
            { 'ax-floating--hidden': !floating.visible },
            'ax-datepicker__panel',
          )
        "
        @keydown="floating.panelOnKeyDown"
      >
        <Calendar
          :value="value ?? undefined"
          :events="props.events"
          :disabled-date="props.disabledDate"
          @change="
            (date) => {
              setValue(date);
              open = false;
            }
          "
        />
      </div>
    </Teleport>
    <button
      v-if="clearable"
      type="button"
      aria-label="清除日期"
      class="ax-datepicker__icon ax-datepicker__clear"
      @mousedown.prevent="setValue('')"
    >
      <Icon name="close" size="sm" />
    </button>
    <span v-else aria-hidden="true" class="ax-datepicker__icon">
      <Icon name="calendar" size="sm" />
    </span>
  </span>
</template>
