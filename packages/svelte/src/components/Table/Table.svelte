<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { TableColumn, TableRowData } from "@weui-skill/core";

  export type { TableColumn, TableRowData };

  export interface TableProps extends Record<string, unknown> {
    columns: TableColumn[];
    data: TableRowData[];
    /** 默认按 data.key */
    rowKey?: (row: TableRowData) => string;
    /** 行可选（首列勾选框，半选联动） */
    selectable?: boolean;
    selectedKeys?: string[];
    defaultSelectedKeys?: string[];
    onSelectedKeysChange?: (keys: string[]) => void;
    size?: "lg" | "md";
    loading?: boolean;
    emptyText?: string | Snippet;
    /** 列设置持久化（显示 / 顺序），存 localStorage */
    settingsKey?: string;
    /** 列设置变更提示文案回调 */
    onSettingsChange?: (note: string) => void;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Table：表头 12px 大写；行高 64 / 48；数字右对齐等宽；无斑马纹与竖线，悬停 surface-muted；
   * 可排序 th[aria-sort]；空态保留表头；固定列 sticky + 渐隐遮罩；树数据缩进 24/层 + aria-expanded；
   * 行数 > 100 虚拟滚动（行高恒定）；列设置（显示 / 顺序）持久化，变更经 onSettingsChange 提示。
   */
  import Icon from "../Icon/Icon.svelte";
  import Skeleton from "../Skeleton/Skeleton.svelte";
  import Dropdown from "../Dropdown/Dropdown.svelte";
  import type { DropdownItem } from "../Dropdown/Dropdown.svelte";
  import { cx } from "../../utils";
  import {
    TABLE_INDENT,
    TABLE_ROW_HEIGHT,
    ariaSortOf as resolveAriaSort,
    collectRowLeaves,
    defaultColumnSettings,
    flattenRows,
    loadSettings,
    nextSortState,
    orderedColumns as resolveColumns,
    rowCheckState as resolveRowCheckState,
    saveSettings,
    sortRows,
    subtreeLeafKeys,
    toggleKey,
    toggleKeys,
    virtualWindow,
    type ColumnSettings,
  } from "@weui-skill/core";

  let {
    columns,
    data,
    rowKey = (row) => String(row.key),
    selectable = false,
    selectedKeys: selectedProp,
    // svelte-ignore state_referenced_locally
    defaultSelectedKeys = [],
    onSelectedKeysChange,
    size = "lg",
    loading = false,
    emptyText = "暂无数据",
    settingsKey,
    onSettingsChange,
    class: className,
  }: TableProps = $props();

  // svelte-ignore state_referenced_locally
  let innerSelected = $state<Set<string>>(new Set(defaultSelectedKeys));
  let sortKey = $state<string | null>(null);
  let sortDir = $state<"asc" | "desc" | null>(null);
  let expanded = $state<Set<string>>(new Set());
  let scrollTop = $state(0);
  let viewportH = $state(0);
  let tableEl = $state<HTMLTableElement | null>(null);
  /** 固定列 sticky 偏移：渲染后按表头实际宽度测量（列宽由内容决定，无法用常量公式） */
  let fixedOffsets = $state<{ left: Record<string, number>; right: Record<string, number> }>({ left: {}, right: {} });

  const selected = $derived(selectedProp !== undefined ? new Set(selectedProp) : innerSelected);

  function setSelect(next: Set<string>) {
    if (selectedProp === undefined) innerSelected = new Set(next);
    onSelectedKeysChange?.([...next]);
  }

  // 列设置（持久化）
  // svelte-ignore state_referenced_locally
  let settings = $state<ColumnSettings>(
    settingsKey ? loadSettings(settingsKey, columns) : defaultColumnSettings(columns),
  );
  $effect(() => {
    if (!settingsKey) return;
    saveSettings(settingsKey, settings);
  });

  const visibleColumns = $derived(resolveColumns(columns, settings));
  const sortedRows = $derived(sortRows(data, columns, sortKey, sortDir));
  const flatRows = $derived(flattenRows(sortedRows, expanded));

  // 虚拟滚动：>100 行启用，行高恒定
  const rowH = $derived(TABLE_ROW_HEIGHT[size]);
  const win = $derived(virtualWindow(flatRows.length, { scrollTop, viewportH, rowH }));
  const virtual = $derived(win.virtual);
  const start = $derived(win.start);
  const end = $derived(win.end);
  const visibleRows = $derived(flatRows.slice(start, end));

  function toggleSort(column: TableColumn) {
    if (!column.sorter) return;
    const next = nextSortState({ key: sortKey, dir: sortDir }, column);
    sortKey = next.key;
    sortDir = next.dir;
  }

  function toggleExpand(key: string) {
    expanded = toggleKey(expanded, key);
  }

  /** 全选按「当前可见顶层行」的整棵子树计 */
  const leafKeys = $derived(collectRowLeaves(sortedRows, rowKey));

  const selectedLeafCount = $derived(leafKeys.filter((k) => selected.has(k)).length);
  const allSelected = $derived(leafKeys.length > 0 && selectedLeafCount === leafKeys.length);
  const someSelected = $derived(selectedLeafCount > 0 && !allSelected);

  function toggleAll() {
    setSelect(toggleKeys(selected, leafKeys));
  }

  function toggleRow(row: TableRowData) {
    setSelect(toggleKeys(selected, subtreeLeafKeys(row, rowKey)));
  }

  function checkedStateOf(row: TableRowData): boolean | "mixed" {
    return resolveRowCheckState(row, selected, rowKey);
  }

  function ariaSortOf(key: string): "ascending" | "descending" | undefined {
    return resolveAriaSort({ key: sortKey, dir: sortDir }, key);
  }

  const hasFixed = $derived(visibleColumns.some((c) => c.fixed));

  // 固定列偏移：从表头实际盒宽逐列累加（支持任意个左/右固定列；列宽随内容与视口变化，用 ResizeObserver 重算）
  $effect(() => {
    const table = tableEl;
    if (!hasFixed || !table) return;
    // 读取以纳入响应依赖：列顺序 / 显示变化时重算
    void visibleColumns.length;
    const compute = () => {
      const cells = Array.from(table.tHead?.rows?.[0]?.cells ?? []);
      const left: Record<string, number> = {};
      const right: Record<string, number> = {};
      let acc = 0;
      for (const cell of cells) {
        const key = cell.dataset.col;
        if (!key) continue;
        if (cell.classList.contains("ax-table__th--fixed-left") || cell.classList.contains("ax-table__check-cell--fixed")) {
          left[key] = acc;
          acc += cell.offsetWidth;
        }
      }
      acc = 0;
      for (let i = cells.length - 1; i >= 0; i--) {
        const key = cells[i]!.dataset.col;
        if (!key) continue;
        if (cells[i]!.classList.contains("ax-table__th--fixed-right")) {
          right[key] = acc;
          acc += cells[i]!.offsetWidth;
        }
      }
      fixedOffsets = { left, right };
    };
    compute();
    // jsdom 等测试环境无 ResizeObserver：只做挂载时一次测量
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(compute);
    observer.observe(table);
    return () => observer.disconnect();
  });

  function fixedStyleFor(column: TableColumn, dir: "left" | "right"): string {
    const value = fixedOffsets[dir][column.key];
    return value === undefined ? "" : `${dir}: ${value}px`;
  }

  function indentStyle(depth: number): string {
    return `display: inline-block; width: ${TABLE_INDENT * depth}px`;
  }

  function spacerStyle(height: number): string {
    return `height: ${height}px`;
  }

  const showToolbar = $derived(settingsKey !== undefined);
</script>

{#snippet checkIcon()}
  <Icon name="check" size="sm" />
{/snippet}

<div class={cx("ax-table-wrap", className)}>
  {#if showToolbar}
    <div class="ax-table__toolbar">
      <Dropdown
        items={settings.order
          .map((key): DropdownItem | null => {
            const column = columns.find((c) => c.key === key);
            if (!column) return null;
            return { key, label: column.title, icon: settings.hidden.includes(key) ? undefined : checkIcon };
          })
          .filter((item) => item !== null)}
        onSelect={(key) => {
          const nextHidden = settings.hidden.includes(key)
            ? settings.hidden.filter((k) => k !== key)
            : [...settings.hidden, key];
          settings = { ...settings, hidden: nextHidden };
          onSettingsChange?.(`列「${columns.find((c) => c.key === key)?.title ?? key}」已${nextHidden.includes(key) ? "隐藏" : "显示"}`);
        }}
      >
        {#snippet trigger(open, toggle)}
          <button
            type="button"
            class="ax-table__settings"
            aria-label="列设置"
            aria-haspopup="menu"
            aria-expanded={open}
            onclick={toggle}
          >
            <Icon name="down" size="sm" aria-hidden="true" />
            列设置
          </button>
        {/snippet}
      </Dropdown>
    </div>
  {/if}
  <div
    class={cx("ax-table__scroll", virtual && "ax-table__scroll--virtual")}
    onscroll={(event) => {
      if (!virtual) return;
      const el = event.currentTarget as HTMLElement;
      scrollTop = el.scrollTop;
      viewportH = el.clientHeight;
    }}
  >
    <table
      bind:this={tableEl}
      class={cx("ax-table", `ax-table--${size}`, {
        "ax-table--virtual": virtual,
        "ax-table--fixed": hasFixed,
      })}
    >
      <thead>
        <tr>
          {#if selectable}
            <th
              scope="col"
              aria-label="全选"
              data-col="__check__"
              class={cx("ax-table__check-cell", hasFixed && "ax-table__check-cell--fixed")}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={someSelected ? "mixed" : allSelected}
                aria-label="全选"
                class={cx("ax-table__check", {
                  "ax-table__check--on": allSelected,
                  "ax-table__check--half": someSelected,
                })}
                onclick={toggleAll}
              ></button>
            </th>
          {/if}
          {#each visibleColumns as column (column.key)}
            <th
              scope="col"
              data-col={column.key}
              aria-sort={ariaSortOf(column.key)}
              class={cx("ax-table__th", {
                "ax-table__th--sortable": Boolean(column.sorter),
                "ax-table__th--right": column.align === "right",
                "ax-table__th--fixed": Boolean(column.fixed),
                "ax-table__th--fixed-left": column.fixed === "left",
                "ax-table__th--fixed-right": column.fixed === "right",
              })}
              style={column.fixed ? fixedStyleFor(column, column.fixed) : undefined}
            >
              {#if column.sorter}
                <button type="button" class="ax-table__sort" onclick={() => toggleSort(column)}>
                  {column.title}
                  <span aria-hidden="true" class={cx("ax-table__arrows", { "ax-table__arrows--on": sortKey === column.key })}>
                    <Icon name="sort" />
                  </span>
                </button>
              {:else}
                {column.title}
              {/if}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#if loading}
          <tr>
            <td colspan={visibleColumns.length + (selectable ? 1 : 0)}>
              <Skeleton lines={3} />
            </td>
          </tr>
        {:else if flatRows.length === 0}
          <!-- 空态保留表头 -->
          <tr class="ax-table__empty-row">
            <td colspan={visibleColumns.length + (selectable ? 1 : 0)} class="ax-table__empty">
              {#if typeof emptyText === "string"}{emptyText}{:else}{@render emptyText()}{/if}
            </td>
          </tr>
        {:else}
          {#if virtual && start > 0}
            <tr aria-hidden="true" style={spacerStyle(start * rowH)}>
              <td colspan={visibleColumns.length + (selectable ? 1 : 0)}></td>
            </tr>
          {/if}
          {#each visibleRows as item (rowKey(item.row))}
            <tr class="ax-table__row">
              {#if selectable}
                <td data-col="__check__" class={cx("ax-table__check-cell", hasFixed && "ax-table__check-cell--fixed")}>
                  {#if item.row.children?.length}
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checkedStateOf(item.row)}
                      aria-label={`选择 ${String(item.row.title ?? rowKey(item.row))}`}
                      class="ax-table__check"
                      onclick={() => toggleRow(item.row)}
                    ></button>
                  {:else}
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={selected.has(rowKey(item.row))}
                      aria-label={`选择 ${String(item.row.title ?? rowKey(item.row))}`}
                      class={cx("ax-table__check", { "ax-table__check--on": selected.has(rowKey(item.row)) })}
                      onclick={() => toggleRow(item.row)}
                    ></button>
                  {/if}
                </td>
              {/if}
              {#each visibleColumns as column, colIndex (column.key)}
                <td
                  data-col={column.key}
                  class={cx("ax-table__td", {
                    "ax-table__td--right": column.align === "right",
                    "ax-table__td--fixed": Boolean(column.fixed),
                    "ax-table__td--fixed-left": column.fixed === "left",
                    "ax-table__td--fixed-right": column.fixed === "right",
                  })}
                  style={column.fixed ? fixedStyleFor(column, column.fixed) : undefined}
                >
                  {#if colIndex === 0}
                    <span style={indentStyle(item.depth)} aria-hidden="true"></span>
                    {#if item.hasChildren}
                      <button
                        type="button"
                        class="ax-table__expand"
                        aria-expanded={item.expanded}
                        aria-label={item.expanded ? `收起 ${String(item.row.title ?? rowKey(item.row))}` : `展开 ${String(item.row.title ?? rowKey(item.row))}`}
                        onclick={() => toggleExpand(rowKey(item.row))}
                      >
                        <Icon name="right" size="sm" aria-hidden="true" />
                      </button>
                    {/if}
                  {/if}
                  <span class={cx({ "ax-table__num": column.align === "right" })}>
                    {String(item.row[column.key] ?? "")}
                  </span>
                </td>
              {/each}
            </tr>
          {/each}
          {#if virtual && end < flatRows.length}
            <tr aria-hidden="true" style={spacerStyle((flatRows.length - end) * rowH)}>
              <td colspan={visibleColumns.length + (selectable ? 1 : 0)}></td>
            </tr>
          {/if}
        {/if}
      </tbody>
    </table>
  </div>
</div>
