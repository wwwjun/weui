<script setup lang="ts">
/**
 * Calendar：周 × 日网格；roving tabindex：焦点跟随选中日（无选中跟今天）。
 * 键盘：方向键 ±1/±7 日、Home/End 本月首末日、PageUp/Down 翻月、Enter/Space 选中。
 * v-model:value 受控/非受控两用；view 受控/非受控两用。
 */
import { computed, ref } from "vue";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";
import { WEEK_LABELS, addDays, addMonths, formatDate, isSameDay, isWeekend, monthGrid, parseDate } from "../_date";

export interface CalendarView {
  year: number;
  month: number;
}

export interface CalendarProps {
  /** 事件点：这些日期在数字下显示 4px 圆点 */
  events?: string[];
  /** 返回 true 的日期禁用（可读、不可选） */
  disabledDate?: (date: Date) => boolean;
  /** 非受控初始视图（年月）；缺省跟随选中日或今天 */
  defaultView?: CalendarView;
  /** 区间高亮：端点按选中样式，中间淡色（RangePicker 悬停预览 / 已选区间） */
  range?: [string, string] | null;
  /** 导航按钮：both 前后都显示（默认）/ prev 仅上月 / next 仅下月 / none 隐藏 */
  nav?: "both" | "prev" | "next" | "none";
  /** 非受控初始选中日期 */
  defaultValue?: string;
}

const props = withDefaults(defineProps<CalendarProps>(), { nav: "both", range: null });
const emit = defineEmits<{
  change: [date: string];
  viewChange: [view: CalendarView];
  dayHover: [date: string | null];
}>();

const model = defineModel<string>("value");
const inner = ref<string | undefined>(props.defaultValue);
const value = computed(() => model.value ?? inner.value);
const selected = computed(() => (value.value ? parseDate(value.value) : null));

const viewModel = defineModel<CalendarView>("view");

const today = new Date();
const innerView = ref<CalendarView>(
  props.defaultView ?? (() => {
    const base = selected.value ?? today;
    return { year: base.getFullYear(), month: base.getMonth() };
  })(),
);
const view = computed<CalendarView>(() => viewModel.value ?? innerView.value);

function changeView(next: CalendarView) {
  if (viewModel.value === undefined) innerView.value = next;
  emit("viewChange", next);
}

const days = computed(() => monthGrid(view.value.year, view.value.month));
const eventSet = computed(() => new Set(props.events ?? []));
const rangeStart = computed(() => (props.range?.[0] ? parseDate(props.range[0]) : null));
const rangeEnd = computed(() => (props.range?.[1] ? parseDate(props.range[1]) : null));

function commit(date: Date) {
  const iso = formatDate(date);
  if (model.value === undefined) inner.value = iso;
  else model.value = iso;
  emit("change", iso);
}

const focusableIso = computed(() => formatDate(selected.value ?? today));

function moveAndCommit(date: Date) {
  changeView({ year: date.getFullYear(), month: date.getMonth() });
  if (!props.disabledDate?.(date)) commit(date);
}

function onKeyDown(event: Event) {
  const kb = event as KeyboardEvent;
  const target = kb.target as HTMLElement;
  const iso = target.getAttribute("data-date");
  if (!iso) return;
  const current = parseDate(iso)!;
  const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (kb.key in step) {
    kb.preventDefault();
    moveAndCommit(addDays(current, step[kb.key]!));
  } else if (kb.key === "Home" || kb.key === "End") {
    kb.preventDefault();
    // Home/End：本月首日 / 末日（末日 = 次月 0 号）
    const date =
      kb.key === "Home"
        ? new Date(view.value.year, view.value.month, 1)
        : new Date(view.value.year, view.value.month + 1, 0);
    moveAndCommit(date);
  } else if (kb.key === "PageUp" || kb.key === "PageDown") {
    kb.preventDefault();
    const next = addMonths(new Date(view.value.year, view.value.month, 1), kb.key === "PageUp" ? -1 : 1);
    changeView({ year: next.getFullYear(), month: next.getMonth() });
  } else if (kb.key === "Enter" || kb.key === " ") {
    kb.preventDefault();
    if (!props.disabledDate?.(current)) commit(current);
  }
}

function onDayHover(event: MouseEvent) {
  const iso = (event.currentTarget as HTMLElement).getAttribute("data-date");
  emit("dayHover", iso);
}

/** 区间 / 选中端点 */
function isEndpoint(date: Date): boolean {
  return (
    (selected.value !== null && isSameDay(date, selected.value)) ||
    (rangeStart.value !== null && isSameDay(date, rangeStart.value)) ||
    (rangeEnd.value !== null && isSameDay(date, rangeEnd.value))
  );
}

function isInMonth(date: Date): boolean {
  return date.getMonth() === view.value.month;
}

const showPrev = computed(() => props.nav === "both" || props.nav === "prev");
const showNext = computed(() => props.nav === "both" || props.nav === "next");

const weeks = Array.from({ length: 6 }, (_, index) => index);
</script>

<template>
  <div :class="cx('ax-calendar', $attrs.class as string)" @mouseleave="emit('dayHover', null)">
    <div class="ax-calendar__head">
      <button
        v-if="showPrev"
        type="button"
        class="ax-calendar__nav"
        aria-label="上一个月"
        @click="
          () => {
            const next = addMonths(new Date(view.year, view.month, 1), -1);
            changeView({ year: next.getFullYear(), month: next.getMonth() });
          }
        "
      >
        <Icon name="left" size="sm" />
      </button>
      <span v-else class="ax-calendar__nav-spacer" aria-hidden="true" />
      <span class="ax-calendar__title" aria-live="polite">{{ view.year }} 年 {{ view.month + 1 }} 月</span>
      <button
        v-if="showNext"
        type="button"
        class="ax-calendar__nav"
        aria-label="下一个月"
        @click="
          () => {
            const next = addMonths(new Date(view.year, view.month, 1), 1);
            changeView({ year: next.getFullYear(), month: next.getMonth() });
          }
        "
      >
        <Icon name="right" size="sm" />
      </button>
      <span v-else class="ax-calendar__nav-spacer" aria-hidden="true" />
    </div>
    <div class="ax-calendar__grid" role="grid" @keydown="onKeyDown">
      <div role="row" class="ax-calendar__row">
        <span v-for="label in WEEK_LABELS" :key="label" role="columnheader" class="ax-calendar__weekday">
          {{ label }}
        </span>
      </div>
      <div v-for="week in weeks" :key="week" role="row" class="ax-calendar__row">
        <button
          v-for="date in days.slice(week * 7, week * 7 + 7)"
          :key="formatDate(date)"
          type="button"
          role="gridcell"
          :data-date="formatDate(date)"
          :aria-selected="isEndpoint(date) || undefined"
          :aria-disabled="props.disabledDate?.(date) || undefined"
          :aria-current="isSameDay(date, today) ? 'date' : undefined"
          :tabindex="formatDate(date) === focusableIso ? 0 : -1"
          :class="
            cx(
              'ax-calendar__day',
              {
                'ax-calendar__day--outside': !isInMonth(date),
                'ax-calendar__day--selected': isEndpoint(date),
                'ax-calendar__day--in-range':
                  rangeStart !== null &&
                  rangeEnd !== null &&
                  !isEndpoint(date) &&
                  date.getTime() > rangeStart.getTime() &&
                  date.getTime() < rangeEnd.getTime(),
                'ax-calendar__day--today': isSameDay(date, today) && !isEndpoint(date),
                'ax-calendar__day--weekend': isWeekend(date) && isInMonth(date),
                'ax-calendar__day--disabled': props.disabledDate?.(date) ?? false,
                'ax-calendar__day--event': eventSet.has(formatDate(date)),
              },
            )
          "
          @mouseenter="onDayHover"
          @click="!props.disabledDate?.(date) && commit(date)"
        >
          {{ date.getDate() }}
        </button>
      </div>
    </div>
  </div>
</template>
