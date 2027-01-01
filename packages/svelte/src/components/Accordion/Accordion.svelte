<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface AccordionItem {
    key: string;
    title: string | Snippet;
    content: string | Snippet;
    disabled?: boolean;
  }

  export interface AccordionProps extends Record<string, unknown> {
    items: AccordionItem[];
    /** 受控展开项 key；传 null 表示全部收起 */
    openKey?: string | null;
    defaultOpenKey?: string | null;
    /** 展开项变化回调；null 表示全部收起 */
    onToggle?: (key: string | null) => void;
    id?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * Accordion · 标题行高 48，1px 分隔；aria-expanded + aria-controls 关联面板；
   * 默认全部收起；同一时刻至多展开一项。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let { items, openKey, defaultOpenKey = null, onToggle, id: idProp, class: className }: AccordionProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const baseId = $derived(idProp ?? `ax-acc-${autoId}`);

  // svelte-ignore state_referenced_locally
  let inner = $state<string | null>(defaultOpenKey);
  const current = $derived(openKey ?? inner);

  const toggle = (key: string, disabled?: boolean) => {
    if (disabled) return;
    const next = current === key ? null : key;
    if (openKey === undefined) inner = next;
    onToggle?.(next);
  };

  const isOpen = (item: AccordionItem) => !item.disabled && item.key === current;
  const triggerIdOf = (item: AccordionItem) => `${baseId}-acc-${item.key}`;
  const panelIdOf = (item: AccordionItem) => `${baseId}-acc-panel-${item.key}`;
</script>

<div class={cx("ax-accordion", className)}>
  {#each items as item (item.key)}
    <div
      class={cx("ax-accordion__item", isOpen(item) && "is-open", item.disabled && "is-disabled")}
    >
      <h3 class="ax-accordion__heading">
        <button
          type="button"
          class="ax-accordion__trigger"
          id={triggerIdOf(item)}
          aria-expanded={isOpen(item)}
          aria-controls={panelIdOf(item)}
          disabled={item.disabled}
          onclick={() => toggle(item.key, item.disabled)}
        >
          <span class="ax-accordion__title">
            {#if typeof item.title === "string"}{item.title}{:else}{@render item.title()}{/if}
          </span>
          <Icon name="down" size="sm" class="ax-accordion__arrow" />
        </button>
      </h3>
      <div
        role="region"
        id={panelIdOf(item)}
        aria-labelledby={triggerIdOf(item)}
        hidden={!isOpen(item)}
        class="ax-accordion__panel"
      >
        {#if typeof item.content === "string"}{item.content}{:else}{@render item.content()}{/if}
      </div>
    </div>
  {/each}
</div>
