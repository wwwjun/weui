<script module lang="ts">

  export interface CascaderOption {
    key: string;
    title: string;
    disabled?: boolean;
    children?: CascaderOption[];
  }

  export interface CascaderProps extends Record<string, unknown> {
    options: CascaderOption[];
    /** 已选叶子 key */
    value?: string;
    defaultValue?: string;
    onChange?: (key: string, path: string[]) => void;
    disabled?: boolean;
    placeholder?: string;
    id?: string;
    class?: string;
  }

  interface Column {
    options: CascaderOption[];
    /** 该列当前高亮（待选）key */
    activeKey: string | null;
  }
</script>

<script lang="ts">
  /**
   * Cascader：分列面板（2px 圆角、1px 边）；已选路径可视化，其余 text-muted；
   * 左右键切列、上下键换项、Enter 确认、Esc 关闭。
   */
  import { flushSync } from "svelte";
  import Icon from "../Icon/Icon.svelte";
  import Floating from "../Floating.svelte";
  import { cx } from "../../utils";

  let {
    options,
    value: valueProp,
    // svelte-ignore state_referenced_locally
    defaultValue,
    onChange,
    disabled = false,
    placeholder = "请选择",
    id,
    class: className,
  }: CascaderProps = $props();

  const autoId = $props.id();
  const triggerId = $derived(id ?? `ax-cascader-${autoId}`);

  let triggerEl = $state<HTMLButtonElement | null>(null);
  // svelte-ignore state_referenced_locally
  let inner = $state<string | undefined>(defaultValue);
  let open = $state(false);
  const value = $derived(valueProp !== undefined ? valueProp : inner);

  function findByKey(key: string): { path: CascaderOption[] } | null {
    const walk = (nodes: CascaderOption[], trail: CascaderOption[]): CascaderOption[] | null => {
      for (const node of nodes) {
        if (node.key === key) return [...trail, node];
        if (node.children?.length) {
          const found = walk(node.children, [...trail, node]);
          if (found) return found;
        }
      }
      return null;
    };
    const path = walk(options, []);
    return path ? { path } : null;
  }

  const selectedPath = $derived(value ? (findByKey(value)?.path ?? null) : null);

  // 面板列：初始列 = 选中路径逐级展开（无选中则只有第一列）
  const initColumns = (): Column[] => {
    if (!selectedPath) return [{ options, activeKey: null }];
    const cols: Column[] = [];
    let level = options;
    for (const node of selectedPath) {
      cols.push({ options: level, activeKey: node.key });
      level = node.children ?? [];
    }
    // 已是叶子：回显路径；中间层：继续展开下一列
    if (level.length > 0) cols.push({ options: level, activeKey: null });
    return cols;
  };
  // svelte-ignore state_referenced_locally
  let columns = $state<Column[]>(initColumns());

  function setValue(key: string, path: CascaderOption[]) {
    if (valueProp === undefined) inner = key;
    onChange?.(key, path.map((n) => n.title));
  }

  function pick(option: CascaderOption, depth: number): Column[] {
    if (option.disabled) return columns;
    const next = columns.slice(0, depth + 1).map((col, i) => (i === depth ? { ...col, activeKey: option.key } : col));
    if (option.children?.length) {
      const withChild: Column[] = [...next, { options: option.children, activeKey: null }];
      // 键盘路径需要聚焦新列，必须同步提交 DOM 后再找目标
      flushSync(() => (columns = withChild));
      return withChild;
    }
    // 叶子：沿各列 activeKey 走出整条路径
    const path: CascaderOption[] = [];
    let pool: CascaderOption[] = options;
    for (let i = 0; i <= depth; i += 1) {
      const key = i === depth ? option.key : next[i]!.activeKey;
      const node = pool.find((o) => o.key === key)!;
      path.push(node);
      pool = node.children ?? [];
    }
    setValue(option.key, path);
    open = false;
    return next;
  }

  function isActiveOf(column: Column, option: CascaderOption) {
    return column.activeKey === option.key;
  }

  function onPathOf(depth: number, option: CascaderOption) {
    return selectedPath ? selectedPath[depth]?.key === option.key : false;
  }

  function handleKeyDown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (!target.hasAttribute("data-cascader-key")) return;
    const depth = Number(target.getAttribute("data-cascader-depth"));
    const column = columns[depth];
    const index = column!.options.findIndex((o) => o.key === target.getAttribute("data-cascader-key"));
    // 焦点移动只在本级联面板内进行，避免多实例 key 碰撞时跨面板跳焦点
    const focusIn = (d: number, key: string) => {
      (event.currentTarget as HTMLElement)
        .querySelector<HTMLElement>(`[data-cascader-key="${key}"][data-cascader-depth="${d}"]`)
        ?.focus();
    };
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = column!.options[(index + 1) % column!.options.length]!;
      focusIn(depth, next.key);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = column!.options[(index - 1 + column!.options.length) % column!.options.length]!;
      focusIn(depth, next.key);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      // 右键：进入当前项子级，聚焦新列首项（pick 返回的最新列状态）
      const current = column!.options[index]!;
      let focusCols = columns;
      if (current.children?.length) focusCols = pick(current, depth);
      const deeper = focusCols[depth + 1];
      const target = deeper?.activeKey ?? deeper?.options[0]?.key;
      if (target) focusIn(depth + 1, target);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (depth > 0) {
        const parentKey = columns[depth - 1]!.activeKey;
        if (parentKey) focusIn(depth - 1, parentKey);
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(column!.options[index]!, depth);
    }
  }
</script>

<span class={cx("ax-cascader", className)}>
  <button
    bind:this={triggerEl}
    id={triggerId}
    type="button"
    aria-haspopup="tree"
    aria-expanded={open}
    class="ax-cascader__trigger"
    {disabled}
    onclick={() => (open = !open)}
  >
    <span class={cx("ax-cascader__label", { "ax-cascader__label--placeholder": !selectedPath })}>
      {#if selectedPath}
        <span class="ax-cascader__path">{selectedPath.slice(0, -1).map((n) => n.title).join(" / ")} / </span>
        {selectedPath[selectedPath.length - 1]!.title}
      {:else}
        {placeholder}
      {/if}
    </span>
    <Icon name="down" size="sm" aria-hidden="true" />
  </button>
  <Floating
    open={open}
    anchor={triggerEl}
    placement="bottom-start"
    layer="dropdown"
    onClose={() => (open = false)}
    class="ax-cascader__panel"
  >
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div class="ax-cascader__columns" role="tree" tabindex={-1} onkeydown={handleKeyDown}>
      {#each columns as column, depth (depth)}
        <div role="group" aria-label={`第 ${depth + 1} 列`} class="ax-cascader__column">
          {#each column.options as option (option.key)}
            <button
              type="button"
              role="treeitem"
              aria-level={depth + 1}
              aria-selected={isActiveOf(column, option) || onPathOf(depth, option)}
              aria-expanded={option.children?.length ? "true" : undefined}
              data-cascader-key={option.key}
              data-cascader-depth={depth}
              tabindex={0}
              class={cx("ax-cascader__option", {
                "ax-cascader__option--active": isActiveOf(column, option) || onPathOf(depth, option),
                "ax-cascader__option--disabled": option.disabled,
              })}
              onclick={() => pick(option, depth)}
            >
              <span class="ax-cascader__title">{option.title}</span>
              {#if option.children?.length}
                <Icon name="right" size="sm" aria-hidden="true" />
              {/if}
            </button>
          {/each}
        </div>
      {/each}
    </div>
  </Floating>
</span>
