<script module lang="ts">
  import type { Snippet } from "svelte";

  /** 菜单项：带 children 时为子菜单（vertical/horizontal 弹出、inline 行内展开） */
  export interface MenuItemType {
    key: string;
    label: string | Snippet;
    /** 前置 16px 线描图标 */
    icon?: Snippet;
    danger?: boolean;
    disabled?: boolean;
    children?: MenuItemType[];
  }

  /** 分组：muted 分组标题，不加分隔线 */
  export interface MenuGroup {
    type: "group";
    key: string;
    label: string | Snippet;
    children: MenuItemType[];
  }

  /** 分隔线 */
  export interface MenuDivider {
    type: "divider";
    key?: string;
  }

  export type MenuEntry = MenuItemType | MenuGroup | MenuDivider;

  export type MenuMode = "vertical" | "horizontal" | "inline";

  export interface MenuProps extends Record<string, unknown> {
    items: MenuEntry[];
    /** 模式：vertical 垂直导航（子级弹出）/ horizontal 顶部导航（子级下弹）/ inline 侧边导航（子级行内展开），默认 vertical */
    mode?: MenuMode;
    /** 受控选中项 */
    selectedKey?: string;
    defaultSelectedKey?: string;
    onSelectedChange?: (key: string) => void;
    /** 选中某项时回调（叶子项） */
    onSelect?: (key: string) => void;
    /** 紧凑模式：项高 32（默认 40） */
    compact?: boolean;
    class?: string;
  }

  function isGroup(entry: MenuEntry): entry is MenuGroup {
    return (entry as MenuGroup).type === "group";
  }

  function isDivider(entry: MenuEntry): entry is MenuDivider {
    return (entry as MenuDivider).type === "divider";
  }

  /** 深度优先找首个可聚焦项 key（跳过 divider / group 自身 / disabled） */
  function firstRovingKey(entries: MenuEntry[]): string | null {
    for (const entry of entries) {
      if (isDivider(entry)) continue;
      if (isGroup(entry)) {
        const key = firstRovingKey(entry.children);
        if (key) return key;
        continue;
      }
      if (!entry.disabled) return entry.key;
    }
    return null;
  }
</script>

<script lang="ts">
  /**
   * Menu · 就地渲染的导航菜单：vertical 弹出子级、horizontal 顶栏下弹、inline 行内展开缩进；
   * 选中信号：vertical/inline 左侧 2px action 线 + surface-muted 底，horizontal 底部 2px action 线；
   * 弹出子级 ≤1 层，更深层级行内展开。
   */
  import Floating from "../Floating.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { RovingFocus } from "../_roving";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { items, mode = "vertical", selectedKey, defaultSelectedKey, onSelectedChange, onSelect, compact = false, class: className }: MenuProps = $props();

  const selected = useControllableState<string | undefined>({
    get value() {
      return selectedKey;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultSelectedKey,
    onChange: (next) => {
      if (next !== undefined) onSelectedChange?.(next);
    },
  });

  let subOpenKey = $state<string | null>(null);
  let inlineOpenKeys = $state<string[]>([]);
  /** roving tabindex 当前停靠项 key：初始为首个非 disabled 项 */
  // svelte-ignore state_referenced_locally
  let rovingKey = $state<string | null>(firstRovingKey(items));
  /** 触发器元素注册表：Floating 锚点按 key 取 */
  const subTriggerRefs = new Map<string, HTMLElement>();
  /** 悬停开合的延迟关闭计时器：从触发器移到面板的间隙内不闪关 */
  let hoverTimer: number | null = null;
  /** 本次子面板是否由点击打开：悬停已打开时点击不再切换关闭 */
  let openedByClick = false;
  // svelte-ignore state_referenced_locally
  const roving = new RovingFocus({
    itemSelector: ".ax-menu__item",
    orientation: mode === "horizontal" ? "horizontal" : "vertical",
    // roving tabindex 单停靠点：漫游落点回写 state，渲染时只有当前项 tabIndex=0
    onMove: (_index, item) => {
      rovingKey = (item as HTMLElement).dataset.menuKey ?? null;
    },
  });

  // 选中项的全部父级 key：父菜单展示激活样式
  const activeAncestors = $derived.by(() => {
    const ancestors = new Set<string>();
    const walk = (entries: MenuEntry[], chain: string[]) => {
      for (const entry of entries) {
        if (isDivider(entry)) continue;
        if (isGroup(entry)) {
          walk(entry.children, chain);
          continue;
        }
        if (entry.children) {
          walk(entry.children, [...chain, entry.key]);
          continue;
        }
        if (entry.key === selected.value) chain.forEach((k) => ancestors.add(k));
      }
    };
    walk(items, []);
    return ancestors;
  });

  function clearHoverTimer() {
    if (hoverTimer !== null) {
      window.clearTimeout(hoverTimer);
      hoverTimer = null;
    }
  }

  function openSub(key: string, byClick = false) {
    clearHoverTimer();
    openedByClick = byClick;
    subOpenKey = key;
  }

  /** 移出后延迟收起：移入面板时 mouseenter 会取消 */
  function scheduleSubClose() {
    clearHoverTimer();
    hoverTimer = window.setTimeout(() => {
      hoverTimer = null;
      openedByClick = false;
      subOpenKey = null;
    }, 150);
  }

  $effect(() => () => clearHoverTimer());

  function pick(item: MenuItemType) {
    if (item.disabled) return;
    selected.set(item.key);
    onSelect?.(item.key);
    // 选中叶子项后收起所有弹出子菜单
    subOpenKey = null;
  }

  function toggleInline(key: string) {
    inlineOpenKeys = inlineOpenKeys.includes(key)
      ? inlineOpenKeys.filter((k) => k !== key)
      : [...inlineOpenKeys, key];
  }

  const registerTrigger = (key: string) => (node: HTMLElement) => {
    subTriggerRefs.set(key, node);
    return () => subTriggerRefs.delete(key);
  };

  /** inline 模式或 depth ≥ 2 时子级行内展开，其余弹出 */
  const isInlineExpand = (depth: number) => mode === "inline" || depth >= 2;

  const itemClsOf = (item: MenuItemType) =>
    cx(
      "ax-menu__item",
      { "ax-menu__item--danger": item.danger, "ax-menu__item--disabled": item.disabled, "ax-menu__item--parent": Boolean(item.children) },
      selected.value === item.key && "ax-menu__item--selected",
      // 子级含选中项时父级也亮激活态
      activeAncestors.has(item.key) && "ax-menu__item--active",
    );

  const isExpanded = (item: MenuItemType, depth: number) =>
    isInlineExpand(depth) ? inlineOpenKeys.includes(item.key) : subOpenKey === item.key;

  const indentStyleOf = (depth: number) =>
    depth > 1 ? `padding-left: calc(var(--space-md) + ${(depth - 1) * 20}px)` : undefined;
</script>

{#snippet itemIcon(icon: Snippet)}
  <span class="ax-menu__icon">{@render icon()}</span>
{/snippet}

{#snippet renderItem(item: MenuItemType, depth: number)}
  <span class="ax-menu__branch">
    <button
      type="button"
      role="menuitem"
      class={itemClsOf(item)}
      style={indentStyleOf(depth)}
      disabled={item.disabled}
      data-menu-key={item.key}
      tabindex={item.disabled ? -1 : rovingKey === item.key ? 0 : -1}
      aria-haspopup={item.children && !isInlineExpand(depth) ? "menu" : undefined}
      aria-expanded={item.children ? isExpanded(item, depth) : undefined}
      {...(item.children && !isInlineExpand(depth) ? { "@attach": registerTrigger(item.key) } : {})}
      onclick={() => {
        if (!item.children) {
          pick(item);
          return;
        }
        if (isInlineExpand(depth)) {
          toggleInline(item.key);
          return;
        }
        // 点击可切换开合；但悬停已打开时不重复切换（保持打开）
        if (subOpenKey === item.key && openedByClick) {
          clearHoverTimer();
          openedByClick = false;
          subOpenKey = null;
        } else {
          openSub(item.key, true);
        }
      }}
      onmouseenter={item.children && !isInlineExpand(depth) ? () => openSub(item.key) : undefined}
      onmouseleave={item.children && !isInlineExpand(depth) ? scheduleSubClose : undefined}
    >
      {#if item.icon}{@render itemIcon(item.icon)}{/if}
      <span class="ax-menu__label">
        {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
      </span>
      {#if item.children}
        <Icon
          name={isInlineExpand(depth) ? (isExpanded(item, depth) ? "down" : "right") : mode === "horizontal" ? "down" : "right"}
          size="sm"
          class="ax-menu__arrow"
        />
      {/if}
    </button>
    {#if item.children && isExpanded(item, depth)}
      {#if isInlineExpand(depth)}
        <span class="ax-menu__inline">
          {#each item.children as child (child.key)}
            {@render renderItem(child, depth + 1)}
          {/each}
        </span>
      {:else}
        <Floating
          open
          anchor={subTriggerRefs.get(item.key) ?? null}
          placement={mode === "horizontal" ? "bottom-start" : "right"}
          layer="dropdown"
          initialFocus="none"
          tabindex={-1}
          onClose={() => {
            openedByClick = false;
            subOpenKey = null;
          }}
          role="menu"
          class="ax-menu__panel ax-menu__panel--sub"
          onmouseenter={clearHoverTimer}
          onmouseleave={scheduleSubClose}
        >
          {#each item.children as child (child.key)}
            {@render renderItem(child, depth + 1)}
          {/each}
        </Floating>
      {/if}
    {/if}
  </span>
{/snippet}

<div
  class={cx("ax-menu", `ax-menu--${mode}`, compact && "ax-menu--compact", className)}
  role="menu"
  tabindex={-1}
  aria-orientation={mode === "horizontal" ? "horizontal" : "vertical"}
  onkeydown={(e) => roving.keydown(e, e.currentTarget)}
>
  {#each items as entry, i (entry.key ?? `divider-${i}`)}
    {#if isDivider(entry)}
      <span role="separator" class="ax-menu__divider"></span>
    {:else if isGroup(entry)}
      <span class="ax-menu__group">
        <span class="ax-menu__group-title">
          {#if typeof entry.label === "string"}{entry.label}{:else}{@render entry.label()}{/if}
        </span>
        {#each entry.children as child (child.key)}
          {@render renderItem(child, 1)}
        {/each}
      </span>
    {:else}
      {@render renderItem(entry, 1)}
    {/if}
  {/each}
</div>
