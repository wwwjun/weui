<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { Placement } from "../_overlay";

  /** 下拉菜单项：danger 项以 1px 线与其余项隔离 */
  export interface DropdownItem {
    key: string;
    label: string | Snippet;
    /** 危险操作（删除等）：danger 文字色 + 上方 1px 隔离线 */
    danger?: boolean;
    disabled?: boolean;
    /** 前置 16px 线描图标 */
    icon?: Snippet;
  }

  export interface DropdownProps extends Record<string, unknown> {
    /** 菜单项 */
    items: DropdownItem[];
    /** 触发器：snippet 收到 (open, toggle)，把 aria-expanded / onclick 接到触发元素上 */
    trigger: Snippet<[boolean, () => void]>;
    /** 受控打开状态 */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** 选中某项（disabled 不触发）；选中后自动关闭 */
    onSelect?: (key: string) => void;
    /** 首选位置，默认 bottom-start */
    placement?: Placement;
    /** 触发器右侧追加下箭头（点箭头同样开合，展开旋转 180°） */
    arrow?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Dropdown：面板 surface + 1px 边 + 2px 圆角 + elevation-lg，项高 32；
   * 危险项 1px 线隔离；上下键漫游、Enter 选中、Esc / 点击外部关闭，焦点回触发器。
   * 与 React 版的差异：无 cloneElement，触发器经 snippet 注入 (open, toggle)；
   * 锚点统一是包装 span（arrow 模式下它就是点箭头的点击区）。
   */
  import Floating from "../Floating.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { RovingFocus } from "../_roving";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { items, trigger, open, defaultOpen = false, onOpenChange, onSelect, placement, arrow = false, class: className }: DropdownProps = $props();

  const openState = useControllableState<boolean>({
    get value() {
      return open;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.(next),
  });

  let triggerEl = $state<HTMLElement | null>(null);

  // 锚点：arrow 模式锚定包装层（点箭头不被「点击外部」关掉），
  // 否则锚定触发器本体（Esc 关闭后焦点回触发器，与 React 版一致）
  const anchorEl = $derived(
    triggerEl === null
      ? null
      : arrow
        ? triggerEl
        : ((triggerEl.querySelector("button, [href], input, [tabindex]") as HTMLElement | null) ?? triggerEl),
  );

  const roving = new RovingFocus({ itemSelector: ".ax-dropdown__item", orientation: "vertical" });

  const toggle = () => openState.set((prev) => !prev);
  const close = () => openState.set(false);

  /** 点击触发器本体之外的区域（箭头 / 包装层）也开合；点触发器本体交给 snippet 的 toggle，避免双重触发 */
  function handleZoneClick(event: MouseEvent) {
    const triggerBtn = triggerEl?.querySelector("button, [href], input, [tabindex]") as HTMLElement | null;
    if (triggerBtn && triggerBtn.contains(event.target as Node)) return;
    toggle();
  }
</script>

<!-- 包装 span 是 Floating 的锚点与 arrow 模式的点击区；键盘用户直接 Tab 到触发器本体 -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
  class="ax-dropdown__trigger"
  tabindex="-1"
  bind:this={triggerEl}
  onclick={handleZoneClick}
>
  {@render trigger(openState.value, toggle)}
  {#if arrow}
    <Icon
      name="down"
      size="sm"
      class={cx("ax-dropdown__arrow", openState.value && "ax-dropdown__arrow--open")}
    />
  {/if}
</span>
<Floating
  open={openState.value}
  anchor={anchorEl}
  {placement}
  layer="dropdown"
  initialFocus="first"
  tabindex={-1}
  onClose={close}
  role="menu"
  aria-orientation="vertical"
  class={cx("ax-dropdown", className)}
  onkeydown={(e) => roving.keydown(e, e.currentTarget as HTMLElement)}
>
  {#each items as item (item.key)}
    <button
      type="button"
      role="menuitem"
      class={cx("ax-dropdown__item", {
        "ax-dropdown__item--danger": item.danger,
        "ax-dropdown__item--disabled": item.disabled,
      })}
      disabled={item.disabled}
      onclick={() => {
        if (item.disabled) return;
        onSelect?.(item.key);
        close();
      }}
    >
      {#if item.icon}<span class="ax-dropdown__icon">{@render item.icon()}</span>{/if}
      <span class="ax-dropdown__label">
        {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
      </span>
    </button>
  {/each}
</Floating>
