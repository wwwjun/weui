<script module lang="ts">
  import type { CalendarProps, CalendarView } from "../Calendar/Calendar.svelte";

  export interface DateRangePickerProps extends Record<string, unknown> {
    /** 选中的区间 [start, end]（yyyy-mm-dd） */
    value?: [string, string];
    defaultValue?: [string, string];
    /** 区间确认回调；allowClear 清空时回调 null */
    onChange?: (range: [string, string] | null) => void;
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
    class?: string;
  }

  type Phase = "start" | "end";

</script>

<script lang="ts">
  /**
   * DateRangePicker：单输入框（start ~ end）+ 双面板月历（联动翻月）。
   * 第一次选起点、第二次选终点（终点早于起点则重新开始）；选终点期间悬停预览区间；
   * 输入框可手输两个日期，Enter 确认。
   */
  import Icon from "../Icon/Icon.svelte";
  import Floating from "../Floating.svelte";
  import Calendar from "../Calendar/Calendar.svelte";
  import { cx } from "../../utils";
  import { addMonths, parseDate } from "../_date";

  let {
    value: valueProp,
    // svelte-ignore state_referenced_locally
    defaultValue,
    onChange,
    disabledDate,
    allowClear = false,
    disabled = false,
    placeholder,
    separator = "~",
    id,
    class: className,
  }: DateRangePickerProps = $props();

  const sepText = $derived(separator || "~");
  const autoId = $props.id();
  const panelId = `ax-daterange-panel-${autoId}`;
  const placeholderText = $derived(
    Array.isArray(placeholder) ? placeholder.join(` ${sepText} `) : (placeholder ?? `开始日期 ${sepText} 结束日期`),
  );

  let wrapperEl = $state<HTMLSpanElement | null>(null);
  // svelte-ignore state_referenced_locally
  let inner = $state<[string, string] | undefined>(defaultValue);
  let open = $state(false);
  let draftStart = $state("");
  /** 手输中的完整文本（含分隔符） */
  let draft = $state("");
  let phase = $state<Phase>("start");
  let preview = $state<string | null>(null);
  let view = $state<CalendarView | undefined>(undefined);

  const committed = $derived(valueProp !== undefined ? valueProp : inner);
  // 选择中显示 draftStart；否则显示受控 / 内部值
  const start = $derived(draftStart || committed?.[0] || "");
  const end = $derived(committed?.[1] || "");

  function setRange(range: [string, string] | null) {
    if (valueProp === undefined) inner = range ?? undefined;
    onChange?.(range);
  }

  function openPanel() {
    if (open) return;
    const base = parseDate(start) ?? parseDate(end) ?? new Date();
    view = { year: base.getFullYear(), month: base.getMonth() };
    phase = end && !start ? "end" : "start";
    preview = null;
    open = true;
  }

  function pick(iso: string) {
    if (disabledDate?.(parseDate(iso)!)) return;
    if (phase === "start") {
      draftStart = iso;
      phase = "end";
      return;
    }
    // 第二击任意日期都能成区间：早于起点时两者交换，较早者为起点
    const range: [string, string] = start && iso < start ? [iso, start] : [start, iso];
    setRange(range);
    resetDraft();
    open = false;
  }

  // 选择中：起点 + 悬停预览（预览早于起点时反向）；已选定：完整区间
  const displayRange = $derived<[string, string] | null>(
    phase === "end" && start
      ? preview
        ? start <= preview
          ? [start, preview]
          : [preview, start]
        : [start, start]
      : start && end && start <= end
        ? [start, end]
        : null,
  );

  /** 输入框展示文本：手输内容优先，其次选终点中的起点提示，最后回显已确认区间 */
  const inputValue = $derived(
    draft !== ""
      ? draft
      : phase === "end" && draftStart
        ? `${draftStart} ${sepText} `
        : committed?.[0] && committed?.[1]
          ? `${committed[0]} ${sepText} ${committed[1]}`
          : "",
  );

  function commitDraft() {
    // 从输入文本中抽取前两个 yyyy-mm-dd
    const dates = (inputValue.match(/\d{4}-\d{2}-\d{2}/g) ?? []).slice(0, 2);
    if (dates.length !== 2) return;
    const [s, e] = dates;
    if (parseDate(s!) && parseDate(e!) && s! <= e!) {
      setRange([s!, e!]);
      resetDraft();
      open = false;
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
    } else if (event.key === "Escape") {
      open = false;
    }
  }

  function resetDraft() {
    draft = "";
    draftStart = "";
    phase = "start";
    preview = null;
  }

  const clearable = $derived(allowClear && !disabled && (committed?.[0] !== undefined || draftStart !== "" || draft !== ""));

  function onHover(iso: string | null) {
    preview = iso;
  }

  function onLeftViewChange(v: CalendarView) {
    view = v;
  }

  function onRightViewChange(v: CalendarView) {
    const prev = addMonths(new Date(v.year, v.month, 1), -1);
    view = { year: prev.getFullYear(), month: prev.getMonth() };
  }

  const secondView = $derived.by<CalendarView | undefined>(() => {
    if (!view) return undefined;
    const next = addMonths(new Date(view.year, view.month, 1), 1);
    return { year: next.getFullYear(), month: next.getMonth() };
  });
</script>

<span bind:this={wrapperEl} class={cx("ax-daterange", clearable && "ax-daterange--clearable", className)} id={id}>
  <input
    type="text"
    role="combobox"
    aria-expanded={open}
    aria-controls={open ? panelId : undefined}
    aria-haspopup="grid"
    aria-autocomplete="none"
    aria-label="日期范围"
    class="ax-daterange__input"
    placeholder={placeholderText}
    {disabled}
    value={inputValue}
    oninput={(event) => (draft = (event.currentTarget as HTMLInputElement).value)}
    onfocus={openPanel}
    onclick={openPanel}
    onkeydown={handleKeyDown}
  />
  <Floating
    open={open}
    anchor={wrapperEl}
    placement="bottom-start"
    layer="dropdown"
    returnFocus={false}
    onClose={() => {
      open = false;
      resetDraft();
    }}
    id={panelId}
    class="ax-daterange__panel"
  >
    <div class="ax-daterange__calendars">
      <Calendar view={view} onViewChange={onLeftViewChange} nav="both" {disabledDate} range={displayRange} onDayHover={onHover} onChange={pick} />
      <Calendar
        view={secondView}
        onViewChange={onRightViewChange}
        nav="next"
        {disabledDate}
        range={displayRange}
        onDayHover={onHover}
        onChange={pick}
      />
    </div>
  </Floating>
  {#if clearable}
    <button
      type="button"
      aria-label="清除日期"
      class="ax-daterange__icon ax-daterange__clear"
      onmousedown={(event) => {
        // 阻止抢走输入框焦点
        event.preventDefault();
        resetDraft();
        setRange(null);
      }}
    >
      <Icon name="close" size="sm" />
    </button>
  {:else}
    <span aria-hidden="true" class="ax-daterange__icon">
      <Icon name="calendar" size="sm" />
    </span>
  {/if}
</span>
