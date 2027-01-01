<script module lang="ts">
  export interface TimePickerProps extends Record<string, unknown> {
    /** 「HH:mm」格式；缺省为非受控 */
    value?: string;
    defaultValue?: string;
    /** (next, prev) 双参数 */
    onChange?: (time: string, prev: string) => void;
    /** 分钟间隔（1 / 5 / 15 等），默认 1 */
    minuteStep?: number;
    disabled?: boolean;
    placeholder?: string;
    id?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * TimePicker：手输 + 自绘双列面板（时 / 分，2px 圆角、1px 边）。
   * 选中 = action 文字 + 左侧 1px 竖线；列内上下键漫游、Enter 提交手输、Esc 关闭。
   */
  import Icon from "../Icon/Icon.svelte";
  import Floating from "../Floating.svelte";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";
  import { buildTimeColumns, normalizeTime, timeParts } from "@weui-skill/core";

  let {
    value: valueProp,
    // svelte-ignore state_referenced_locally
    defaultValue,
    onChange,
    minuteStep = 1,
    disabled = false,
    placeholder = "HH:mm",
    id,
    class: className,
  }: TimePickerProps = $props();

  const uid = $props.id();
  const baseId = `ax-timepicker-${uid}`;

  const valueState = useControllableState<string>({
    get value() {
      return valueProp;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultValue ?? "",
    onChange: (next, prev) => onChange?.(next, prev),
  });
  let open = $state(false);
  // svelte-ignore state_referenced_locally
  let draft = $state(valueState.value);
  // 最近一次 commit 的值：区分「内部 commit」（value 随之变化）与「受控父级未采纳」（value 未变，草稿拉回）
  let committed = $state<string | null>(null);
  let inputEl = $state<HTMLInputElement | null>(null);
  let panelEl = $state<HTMLDivElement | null>(null);

  const columns = $derived(buildTimeColumns(minuteStep));
  const hours = $derived(columns.hours);
  const minutes = $derived(columns.minutes);

  const parts = $derived(timeParts(valueState.value));
  const hour = $derived(parts.hour);
  const minute = $derived(parts.minute);

  // 面板打开时把选中项滚到可视区（jsdom 无 scrollIntoView，跳过）
  $effect(() => {
    if (!open) return;
    const selected = panelEl?.querySelector<HTMLElement>("[aria-selected='true']");
    selected?.scrollIntoView?.({ block: "nearest" });
  });

  // 草稿同步：value 变化（受控父级回写 / 非受控内部 commit）→ 草稿跟随；
  // 受控且 commit 后 value 未变（父级未采纳）→ 拉回受控值，保证显示与受控语义一致
  $effect(() => {
    const v = valueState.value;
    if (committed === null) {
      draft = v;
      return;
    }
    if (v !== committed) draft = v;
    committed = null;
  });

  function commit(next: string) {
    committed = next;
    valueState.set(next);
    draft = next;
  }

  function commitDraft() {
    const parsed = normalizeTime(draft);
    if (parsed) commit(parsed);
  }

  function handleInputKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
      open = false;
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      open = true;
    } else if (event.key === "Escape") {
      open = false;
    }
  }

  function pick(kind: "hour" | "minute", cell: string) {
    commit(kind === "hour" ? `${cell}:${minute}` : `${hour}:${cell}`);
  }

  // 列内上下键漫游：沿当前列循环移动
  function roving(event: KeyboardEvent, kind: "hour" | "minute") {
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const cells = Array.from(
      (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(`[role='option'][data-kind='${kind}']`),
    );
    if (!cells.length) return;
    const from = cells.indexOf(document.activeElement as HTMLElement);
    const fallback = Math.max(
      cells.findIndex((cell) => cell.getAttribute("aria-selected") === "true"),
      0,
    );
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = cells.length - 1;
    else {
      const base = from === -1 ? fallback : from;
      next = event.key === "ArrowDown" ? base + 1 : base - 1;
      if (next < 0) next = cells.length - 1;
      else if (next > cells.length - 1) next = 0;
    }
    event.preventDefault();
    cells[next]!.focus();
  }

  function isSelectedCell(cells: string[], current: string, cell: string) {
    return cell === (cells.includes(current) ? current : null);
  }
</script>

{#snippet column(kind: "hour" | "minute", cells: string[], current: string, label: string)}
  <div class="ax-timepicker__col" role="group" aria-label={label}>
    <div class="ax-timepicker__col-title" aria-hidden="true">{label}</div>
    <div
      role="listbox"
      id={`${baseId}-${kind}`}
      aria-label={label}
      tabindex={-1}
      class="ax-timepicker__cells"
      onkeydown={(event) => roving(event, kind)}
    >
      {#each cells as cell (cell)}
        <button
          type="button"
          role="option"
          aria-selected={isSelectedCell(cells, current, cell)}
          tabindex={isSelectedCell(cells, current, cell) ? 0 : -1}
          data-kind={kind}
          class={cx("ax-timepicker__cell", { "ax-timepicker__cell--selected": isSelectedCell(cells, current, cell) })}
          onclick={() => pick(kind, cell)}
        >
          {cell}
        </button>
      {/each}
    </div>
  </div>
{/snippet}

<span class={cx("ax-timepicker", className)}>
  <input
    bind:this={inputEl}
    {id}
    type="text"
    role="combobox"
    aria-expanded={open}
    aria-controls={open ? `${baseId}-hour ${baseId}-minute` : undefined}
    aria-haspopup="listbox"
    aria-autocomplete="none"
    class="ax-timepicker__input"
    {placeholder}
    {disabled}
    value={draft}
    oninput={(event) => {
      draft = (event.currentTarget as HTMLInputElement).value;
      open = true;
    }}
    onfocus={() => (open = true)}
    onclick={() => (open = true)}
    onkeydown={handleInputKeyDown}
  />
  <Floating
    open={open}
    anchor={inputEl}
    placement="bottom-start"
    layer="dropdown"
    returnFocus={false}
    onClose={() => (open = false)}
    class="ax-timepicker__panel"
  >
    <div bind:this={panelEl} class="ax-timepicker__cols">
      {@render column("hour", hours, hour, "时")}
      {@render column("minute", minutes, minute, "分")}
    </div>
  </Floating>
  <span aria-hidden="true" class="ax-timepicker__icon">
    <Icon name="clock" size="sm" />
  </span>
</span>
