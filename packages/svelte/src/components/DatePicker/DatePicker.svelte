<script module lang="ts">
  import type { CalendarProps } from "../Calendar/Calendar.svelte";


  export interface DatePickerProps extends Record<string, unknown> {
    value?: string;
    defaultValue?: string;
    onChange?: (date: string) => void;
    /** 透传给面板 Calendar */
    events?: CalendarProps["events"];
    disabledDate?: CalendarProps["disabledDate"];
    disabled?: boolean;
    /** 有值时悬停显示清空按钮；清空后 draft 为空并回调 onChange("") */
    allowClear?: boolean;
    placeholder?: string;
    id?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * DatePicker：手输 + 自绘月历面板（2px 圆角、1px 边）；今天描边、选中 action 填充。
   * 方向键改值、Enter 确认手输或选中、Esc 关闭；禁用日可读不可选；日历后缀图标，allowClear 悬停清空。
   */
  import Icon from "../Icon/Icon.svelte";
  import Floating from "../Floating.svelte";
  import Calendar from "../Calendar/Calendar.svelte";
  import { cx } from "../../utils";
  import { formatDate, parseDate } from "../_date";

  let {
    value: valueProp,
    // svelte-ignore state_referenced_locally
    defaultValue,
    onChange,
    events,
    disabledDate,
    allowClear = false,
    disabled = false,
    placeholder = "yyyy-mm-dd",
    id,
    class: className,
  }: DatePickerProps = $props();

  const autoId = $props.id();
  const inputId = $derived(id ?? `ax-datepicker-${autoId}`);
  const panelId = $derived(`ax-datepicker-panel-${autoId}`);

  let inputEl = $state<HTMLInputElement | null>(null);

  // svelte-ignore state_referenced_locally
  let inner = $state<string | undefined>(defaultValue);
  let open = $state(false);
  // svelte-ignore state_referenced_locally
  let draft = $state(valueProp ?? defaultValue ?? "");

  const value = $derived(valueProp !== undefined ? valueProp : inner);

  function setValue(next: string) {
    if (valueProp === undefined) inner = next === "" ? undefined : next;
    draft = next;
    onChange?.(next);
  }

  function commitDraft() {
    const parsed = parseDate(draft);
    if (parsed && !disabledDate?.(parsed)) setValue(formatDate(parsed));
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
      open = false;
    } else if (event.key === "Escape") {
      open = false;
    }
  }

  const clearable = $derived(allowClear && !disabled && draft !== "");
</script>

<span class={cx("ax-datepicker", clearable && "ax-datepicker--clearable", className)}>
  <input
    bind:this={inputEl}
    id={inputId}
    type="text"
    role="combobox"
    aria-expanded={open}
    aria-controls={open ? panelId : undefined}
    aria-haspopup="grid"
    aria-autocomplete="none"
    class="ax-datepicker__input"
    {placeholder}
    {disabled}
    value={draft}
    oninput={(event) => {
      draft = (event.currentTarget as HTMLInputElement).value;
      open = true;
    }}
    onfocus={() => (open = true)}
    onclick={() => (open = true)}
    onkeydown={handleKeyDown}
  />
  <Floating
    open={open}
    anchor={inputEl}
    placement="bottom-start"
    layer="dropdown"
    returnFocus={false}
    onClose={() => (open = false)}
    id={panelId}
    class="ax-datepicker__panel"
  >
    <Calendar
      {value}
      {events}
      {disabledDate}
      onChange={(date) => {
        setValue(date);
        open = false;
      }}
    />
  </Floating>
  {#if clearable}
    <button
      type="button"
      aria-label="清除日期"
      class="ax-datepicker__icon ax-datepicker__clear"
      onmousedown={(event) => {
        // 阻止抢走输入框焦点，面板保持打开
        event.preventDefault();
        setValue("");
      }}
    >
      <Icon name="close" size="sm" />
    </button>
  {:else}
    <span aria-hidden="true" class="ax-datepicker__icon">
      <Icon name="calendar" size="sm" />
    </span>
  {/if}
</span>
