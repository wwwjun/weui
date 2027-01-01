<script module lang="ts">
  export interface TransferItem {
    key: string;
    title: string;
    disabled?: boolean;
  }

  export interface TransferProps extends Record<string, unknown> {
    /** 全量数据 */
    data: TransferItem[];
    /** 已选（右栏）keys，受控 */
    targetKeys?: string[];
    defaultTargetKeys?: string[];
    onChange?: (targetKeys: string[], direction: "left" | "right", movedKeys: string[]) => void;
    /** 栏标题，默认「未选 / 已选」 */
    titles?: [string, string];
    disabled?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Transfer：双栏 + 中间移动按钮（无可移项时禁用）；表头 12px 带已选计数；
   * 项可勾选、禁用项不可移；窄屏改上下布局（CSS）。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let {
    data,
    targetKeys: targetProp,
    // svelte-ignore state_referenced_locally
    defaultTargetKeys = [],
    onChange,
    // svelte-ignore state_referenced_locally
    titles = ["未选", "已选"],
    disabled = false,
    class: className,
  }: TransferProps = $props();

  // svelte-ignore state_referenced_locally
  let innerTarget = $state<Set<string>>(new Set(defaultTargetKeys));
  let leftChecked = $state<Set<string>>(new Set());
  let rightChecked = $state<Set<string>>(new Set());

  const target = $derived(targetProp !== undefined ? new Set(targetProp) : innerTarget);

  function setTarget(next: Set<string>, direction: "left" | "right", movedKeys: string[]) {
    if (targetProp === undefined) innerTarget = new Set(next);
    onChange?.([...next], direction, movedKeys);
  }

  function toggle(side: "left" | "right", key: string) {
    const current = side === "left" ? leftChecked : rightChecked;
    const next = new Set(current);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    if (side === "left") leftChecked = next;
    else rightChecked = next;
  }

  function moveRight() {
    const movable = [...leftChecked].filter((k) => {
      const item = data.find((d) => d.key === k);
      return item && !item.disabled && !target.has(k);
    });
    if (movable.length === 0) return;
    const next = new Set([...target, ...movable]);
    setTarget(next, "right", movable);
    leftChecked = new Set();
  }

  function moveLeft() {
    const movable = [...rightChecked].filter((k) => {
      const item = data.find((d) => d.key === k);
      return item && !item.disabled;
    });
    if (movable.length === 0) return;
    const next = new Set(target);
    for (const k of movable) next.delete(k);
    setTarget(next, "left", movable);
    rightChecked = new Set();
  }

  const sourceItems = $derived(data.filter((d) => !target.has(d.key)));
  const targetItems = $derived(data.filter((d) => target.has(d.key)));
</script>

{#snippet column(side: "left" | "right", items: TransferItem[], checked: Set<string>, title: string, count: number)}
  <div class="ax-transfer__column" aria-label={title}>
    <div class="ax-transfer__head">
      <span class="ax-transfer__title">{title}</span>
      <span class="ax-transfer__count" aria-live="polite">已选 {count}</span>
    </div>
    <ul class="ax-transfer__list" role="listbox" aria-multiselectable="true" aria-label={title}>
      {#if items.length === 0}
        <li class="ax-transfer__empty">暂无数据</li>
      {:else}
        {#each items as item (item.key)}
          <li>
            <button
              type="button"
              role="option"
              aria-selected={checked.has(item.key)}
              aria-disabled={item.disabled || undefined}
              class={cx("ax-transfer__item", {
                "ax-transfer__item--selected": checked.has(item.key),
                "ax-transfer__item--disabled": item.disabled,
              })}
              onclick={() => {
                if (!item.disabled && !disabled) toggle(side, item.key);
              }}
            >
              <span aria-hidden="true" class={cx("ax-transfer__box", { "ax-transfer__box--on": checked.has(item.key) })}></span>
              <span class="ax-transfer__item-title">{item.title}</span>
            </button>
          </li>
        {/each}
      {/if}
    </ul>
  </div>
{/snippet}

<div class={cx("ax-transfer", className)}>
  {@render column("left", sourceItems, leftChecked, titles[0]!, sourceItems.length - sourceItems.filter((i) => i.disabled).length)}
  <div class="ax-transfer__actions">
    <button
      type="button"
      class="ax-transfer__move"
      aria-label="移到已选"
      disabled={disabled || leftChecked.size === 0}
      onclick={moveRight}
    >
      <Icon name="right" size="sm" aria-hidden="true" />
    </button>
    <button
      type="button"
      class="ax-transfer__move"
      aria-label="移回未选"
      disabled={disabled || rightChecked.size === 0}
      onclick={moveLeft}
    >
      <Icon name="left" size="sm" aria-hidden="true" />
    </button>
  </div>
  {@render column("right", targetItems, rightChecked, titles[1]!, targetItems.length - targetItems.filter((i) => i.disabled).length)}
</div>
