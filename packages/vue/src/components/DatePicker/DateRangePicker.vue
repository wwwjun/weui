<script setup lang="ts">
/**
 * DateRangePicker：单输入框（start ~ end）+ 双面板月历（联动翻月）。
 * 第一次选起点、第二次选终点（终点早于起点则重新开始）；选终点期间悬停预览区间；
 * 输入框可手输两个日期，Enter 确认。v-model 受控/非受控两用；清空回调 onChange(null)。
 */
import { computed, ref } from "vue";
import { useFloating } from "../_floating";
import Calendar from "../Calendar/Calendar.vue";
import Icon from "../Icon/Icon.vue";
import { addMonths, parseDate } from "../_date";
import { cx } from "../../utils";
import type { CalendarProps, CalendarView } from "../Calendar/Calendar.vue";

export interface DateRangePickerProps {
  /** 非受控初始区间 [start, end]（yyyy-mm-dd） */
  defaultValue?: [string, string];
  /** 返回 true 的日期禁用（可读、不可选），透传给面板 Calendar */
  disabledDate?: CalendarProps["disabledDate"];
  /** 有值时悬停显示清空按钮 */
  allowClear?: boolean;
  disabled?: boolean;
  /** 占位文字；传 [起, 止] 时以分隔符拼接 */
  placeholder?: [string, string] | string;
  /** 起止分隔符，默认 "~" */
  separator?: string;
  id?: string;
  className?: string;
}

const props = withDefaults(defineProps<DateRangePickerProps>(), {
  defaultValue: undefined,
  disabledDate: undefined,
  allowClear: false,
  disabled: false,
  placeholder: undefined,
  separator: "~",
  id: undefined,
  className: undefined,
});

const emit = defineEmits<{ change: [range: [string, string] | null] }>();

const model = defineModel<[string, string]>("value");

type Phase = "start" | "end";

const sepText = computed(() => props.separator || "~");
const placeholderText = computed(() =>
  Array.isArray(props.placeholder)
    ? props.placeholder.join(` ${sepText.value} `)
    : (props.placeholder ?? `开始日期 ${sepText.value} 结束日期`),
);

const wrapperRef = ref<HTMLElement | null>(null);
const inner = ref<[string, string] | undefined>(props.defaultValue);
const open = ref(false);
const draftStart = ref("");
/** 手输中的完整文本（含分隔符） */
const draft = ref("");
const phase = ref<Phase>("start");
const preview = ref<string | null>(null);
const view = ref<CalendarView | undefined>(undefined);

const committed = computed(() => model.value ?? inner.value);
// 选择中显示 draftStart；否则显示受控 / 内部值
const start = computed(() => draftStart.value || committed.value?.[0] || "");
const end = computed(() => committed.value?.[1] || "");

function setRange(range: [string, string] | null) {
  if (model.value === undefined) inner.value = range ?? undefined;
  emit("change", range);
}

function openPanel() {
  // jsdom 会向 disabled 输入框派发 click；真实浏览器不会，此处对齐浏览器行为
  if (props.disabled || open.value) return;
  const base = parseDate(start.value) ?? parseDate(end.value) ?? new Date();
  view.value = { year: base.getFullYear(), month: base.getMonth() };
  phase.value = end.value && !start.value ? "end" : "start";
  preview.value = null;
  open.value = true;
}

function pick(iso: string) {
  if (props.disabledDate?.(parseDate(iso)!)) return;
  if (phase.value === "start") {
    draftStart.value = iso;
    phase.value = "end";
    return;
  }
  // 第二击任意日期都能成区间：早于起点时两者交换，较早者为起点
  const range: [string, string] = start.value && iso < start.value ? [iso, start.value] : [start.value, iso];
  setRange(range);
  draftStart.value = "";
  open.value = false;
}

// 选择中：起点 + 悬停预览（预览早于起点时反向）；已选定：完整区间
const displayRange = computed<[string, string] | null>(() =>
  phase.value === "end" && start.value
    ? preview.value
      ? start.value <= preview.value
        ? [start.value, preview.value]
        : [preview.value, start.value]
      : [start.value, start.value]
    : start.value && end.value && start.value <= end.value
      ? [start.value, end.value]
      : null,
);

/** 输入框展示文本：手输内容优先，其次选终点中的起点提示，最后回显已确认区间 */
const inputValue = computed(() =>
  draft.value !== ""
    ? draft.value
    : phase.value === "end" && draftStart.value
      ? `${draftStart.value} ${sepText.value} `
      : committed.value?.[0] && committed.value?.[1]
        ? `${committed.value[0]} ${sepText.value} ${committed.value[1]}`
        : "",
);

function commitDraft() {
  // 从输入文本中抽取前两个 yyyy-mm-dd
  const dates = (inputValue.value.match(/\d{4}-\d{2}-\d{2}/g) ?? []).slice(0, 2);
  if (dates.length !== 2) return;
  const [s, e] = dates;
  if (parseDate(s) && parseDate(e) && s <= e) {
    setRange([s, e]);
    resetDraft();
    open.value = false;
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === "Enter") {
    event.preventDefault();
    commitDraft();
  } else if (event.key === "Escape") {
    open.value = false;
  }
}

function resetDraft() {
  draft.value = "";
  draftStart.value = "";
  phase.value = "start";
  preview.value = null;
}

const clearable = computed(
  () =>
    props.allowClear &&
    !props.disabled &&
    (committed.value?.[0] !== undefined || draftStart.value !== "" || draft.value !== ""),
);

const panelRef = ref<HTMLElement | null>(null);

const floating = useFloating({
  open,
  anchor: wrapperRef,
  panel: panelRef,
  onClose: () => {
    open.value = false;
    resetDraft();
  },
  placement: "bottom-start",
  layer: "dropdown",
  returnFocus: false,
});

const secondView = computed<CalendarView | undefined>(() => {
  if (!view.value) return undefined;
  const next = addMonths(new Date(view.value.year, view.value.month, 1), 1);
  return { year: next.getFullYear(), month: next.getMonth() };
});

function onInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value;
}
</script>

<template>
  <span
    :id="props.id"
    ref="wrapperRef"
    :class="cx('ax-daterange', clearable && 'ax-daterange--clearable', props.className)"
  >
    <input
      type="text"
      role="combobox"
      :aria-expanded="open"
      aria-haspopup="grid"
      aria-autocomplete="none"
      aria-label="日期范围"
      class="ax-daterange__input"
      :placeholder="placeholderText"
      :disabled="props.disabled"
      :value="inputValue"
      @input="onInput"
      @focus="openPanel"
      @click="openPanel"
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
            'ax-daterange__panel',
          )
        "
        @keydown="floating.panelOnKeyDown"
      >
        <div class="ax-daterange__calendars">
          <Calendar
            :view="view"
            nav="both"
            :range="displayRange"
            :disabled-date="props.disabledDate"
            @view-change="(v) => (view = v)"
            @day-hover="(iso) => (preview = iso)"
            @change="pick"
          />
          <Calendar
            :view="secondView"
            nav="next"
            :range="displayRange"
            :disabled-date="props.disabledDate"
            @view-change="
              (v) => {
                const prev = addMonths(new Date(v.year, v.month, 1), -1);
                view = { year: prev.getFullYear(), month: prev.getMonth() };
              }
            "
            @day-hover="(iso) => (preview = iso)"
            @change="pick"
          />
        </div>
      </div>
    </Teleport>
    <button
      v-if="clearable"
      type="button"
      aria-label="清除日期"
      class="ax-daterange__icon ax-daterange__clear"
      @mousedown.prevent="
        () => {
          resetDraft();
          setRange(null);
        }
      "
    >
      <Icon name="close" size="sm" />
    </button>
    <span v-else aria-hidden="true" class="ax-daterange__icon">
      <Icon name="calendar" size="sm" />
    </span>
  </span>
</template>
