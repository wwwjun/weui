<script module lang="ts">
  export interface CalendarView {
    year: number;
    month: number;
  }

  export interface CalendarProps extends Record<string, unknown> {
    /** 选中的日期（yyyy-mm-dd，本地时区） */
    value?: string;
    defaultValue?: string;
    onChange?: (date: string) => void;
    /** 事件点：这些日期在数字下显示 4px 圆点 */
    events?: string[];
    /** 返回 true 的日期禁用（可读、不可选） */
    disabledDate?: (date: Date) => boolean;
    /** 受控视图（年月）；不传则内部维护 */
    view?: CalendarView;
    defaultView?: CalendarView;
    onViewChange?: (view: CalendarView) => void;
    /** 区间高亮：端点按选中样式，中间淡色（RangePicker 悬停预览 / 已选区间） */
    range?: [string, string] | null;
    /** 悬停某日回调（传 null 表示移出网格）；RangePicker 悬停预览用 */
    onDayHover?: (date: string | null) => void;
    /** 导航按钮：both 前后都显示（默认）/ prev 仅上月 / next 仅下月 / none 隐藏 */
    nav?: "both" | "prev" | "next" | "none";
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Calendar：周 × 日网格；roving tabindex 焦点跟随选中日（无选中跟今天）；
   * 方向键 ±1/±7 天、Home/End 本月首末日、PageUp/PageDown 翻月。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";
  import {
    WEEK_LABELS,
    addDays,
    addMonths,
    formatDate,
    isSameDay,
    isWeekend,
    monthGrid,
    parseDate,
  } from "../_date";

  let {
    value: valueProp,
    // svelte-ignore state_referenced_locally
    defaultValue,
    onChange,
    events,
    disabledDate,
    view: viewProp,
    // svelte-ignore state_referenced_locally
    defaultView,
    onViewChange,
    range,
    onDayHover,
    nav = "both",
    class: className,
  }: CalendarProps = $props();

  const today = new Date();

  // svelte-ignore state_referenced_locally
  let inner = $state<string | undefined>(defaultValue);
  const value = $derived(valueProp !== undefined ? valueProp : inner);
  const selected = $derived(value ? parseDate(value) : null);

  const initView = (() => {
    if (defaultView) return defaultView;
    const base = selected ?? today;
    return { year: base.getFullYear(), month: base.getMonth() };
  })();
  // svelte-ignore state_referenced_locally
  let innerView = $state<CalendarView>(initView);
  const view = $derived(viewProp ?? innerView);

  function changeView(next: CalendarView) {
    if (viewProp === undefined) innerView = next;
    onViewChange?.(next);
  }

  const days = $derived(monthGrid(view.year, view.month));
  const eventSet = $derived(new Set(events ?? []));
  const rangeStart = $derived(range?.[0] ? parseDate(range[0]) : null);
  const rangeEnd = $derived(range?.[1] ? parseDate(range[1]) : null);

  function commit(date: Date) {
    const iso = formatDate(date);
    if (valueProp === undefined) inner = iso;
    onChange?.(iso);
  }

  const focusableDate = $derived(selected ?? today);
  const focusableIso = $derived(formatDate(focusableDate));

  function moveAndCommit(date: Date) {
    changeView({ year: date.getFullYear(), month: date.getMonth() });
    if (!disabledDate?.(date)) commit(date);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    const iso = target.getAttribute("data-date");
    if (!iso) return;
    const current = parseDate(iso)!;
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in step) {
      event.preventDefault();
      moveAndCommit(addDays(current, step[event.key]!));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      // Home/End：本月首日 / 末日（末日 = 次月 0 号）
      const date = event.key === "Home" ? new Date(view.year, view.month, 1) : new Date(view.year, view.month + 1, 0);
      moveAndCommit(date);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      const next = addMonths(new Date(view.year, view.month, 1), event.key === "PageUp" ? -1 : 1);
      changeView({ year: next.getFullYear(), month: next.getMonth() });
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!disabledDate?.(current)) commit(current);
    }
  }

  function handleDayHover(event: MouseEvent) {
    const iso = (event.currentTarget as HTMLElement).getAttribute("data-date");
    onDayHover?.(iso);
  }

  const showPrev = $derived(nav === "both" || nav === "prev");
  const showNext = $derived(nav === "both" || nav === "next");

  function isEndpointOf(date: Date) {
    return (
      (selected !== null && isSameDay(date, selected)) ||
      (rangeStart !== null && isSameDay(date, rangeStart)) ||
      (rangeEnd !== null && isSameDay(date, rangeEnd))
    );
  }

  function inRangeOf(date: Date, isEndpoint: boolean) {
    return (
      rangeStart !== null && rangeEnd !== null && !isEndpoint &&
      date.getTime() > rangeStart.getTime() && date.getTime() < rangeEnd.getTime()
    );
  }

  /** 预计算的渲染模型（42 格） */
  interface CalendarCell {
    date: Date;
    iso: string;
    inMonth: boolean;
    isEndpoint: boolean;
    inRange: boolean;
    isToday: boolean;
    disabled: boolean;
  }
  const cells = $derived.by<CalendarCell[]>(() =>
    days.map((date) => {
      const isEndpoint = isEndpointOf(date);
      return {
        date,
        iso: formatDate(date),
        inMonth: date.getMonth() === view.month,
        isEndpoint,
        inRange: inRangeOf(date, isEndpoint),
        isToday: isSameDay(date, today),
        disabled: disabledDate?.(date) ?? false,
      };
    }),
  );

  function dayClass(cell: CalendarCell) {
    return cx("ax-calendar__day", {
      "ax-calendar__day--outside": !cell.inMonth,
      "ax-calendar__day--selected": cell.isEndpoint,
      "ax-calendar__day--in-range": cell.inRange,
      "ax-calendar__day--today": cell.isToday && !cell.isEndpoint,
      "ax-calendar__day--weekend": isWeekend(cell.date) && cell.inMonth,
      "ax-calendar__day--disabled": cell.disabled,
      "ax-calendar__day--event": eventSet.has(cell.iso),
    });
  }
</script>

<div class={cx("ax-calendar", className)} role="presentation" onmouseleave={() => onDayHover?.(null)}>
  <div class="ax-calendar__head">
    {#if showPrev}
      <button
        type="button"
        class="ax-calendar__nav"
        aria-label="上一个月"
        onclick={() => {
          const next = addMonths(new Date(view.year, view.month, 1), -1);
          changeView({ year: next.getFullYear(), month: next.getMonth() });
        }}
      >
        <Icon name="left" size="sm" />
      </button>
    {:else}
      <span class="ax-calendar__nav-spacer" aria-hidden="true"></span>
    {/if}
    <span class="ax-calendar__title" aria-live="polite">
      {view.year} 年 {view.month + 1} 月
    </span>
    {#if showNext}
      <button
        type="button"
        class="ax-calendar__nav"
        aria-label="下一个月"
        onclick={() => {
          const next = addMonths(new Date(view.year, view.month, 1), 1);
          changeView({ year: next.getFullYear(), month: next.getMonth() });
        }}
      >
        <Icon name="right" size="sm" />
      </button>
    {:else}
      <span class="ax-calendar__nav-spacer" aria-hidden="true"></span>
    {/if}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div class="ax-calendar__grid" role="grid" tabindex={-1} onkeydown={handleKeyDown}>
    <div role="row" class="ax-calendar__row">
      {#each WEEK_LABELS as label (label)}
        <span role="columnheader" class="ax-calendar__weekday">{label}</span>
      {/each}
    </div>
    {#each Array.from({ length: 6 }, (_, week) => week) as week (week)}
      <div role="row" class="ax-calendar__row">
        {#each cells.slice(week * 7, week * 7 + 7) as cell (cell.iso)}
          <button
            type="button"
            role="gridcell"
            data-date={cell.iso}
            aria-selected={cell.isEndpoint || undefined}
            aria-disabled={cell.disabled || undefined}
            aria-current={cell.isToday ? "date" : undefined}
            tabindex={cell.iso === focusableIso ? 0 : -1}
            class={dayClass(cell)}
            onmouseenter={handleDayHover}
            onclick={() => {
              if (!cell.disabled) commit(cell.date);
            }}
          >
            {cell.date.getDate()}
          </button>
        {/each}
      </div>
    {/each}
  </div>
</div>
