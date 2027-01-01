<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface TabItem {
    key: string;
    label: string | Snippet;
    disabled?: boolean;
    /** 页签对应面板；不传则只渲染页签条 */
    content?: string | Snippet;
  }

  export interface TabsProps extends Record<string, unknown> {
    items: TabItem[];
    /** 受控当前页签 key */
    activeKey?: string;
    defaultActiveKey?: string;
    onChange?: (key: string) => void;
    id?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * Tabs · 文字页签 + 1px action 底线；未选 text-muted；切换只做底线位移 220ms。
   * 左右键在页签间漫游（roving tabindex），Home / End 跳首尾。
   */
  import { RovingFocus } from "../_roving";
  import { cx } from "../../utils";

  let { items, activeKey, defaultActiveKey, onChange, id: idProp, class: className }: TabsProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const baseId = $derived(idProp ?? `ax-tabs-${autoId}`);

  // svelte-ignore state_referenced_locally
  let inner = $state<string | undefined>(defaultActiveKey ?? items[0]?.key);
  const current = $derived(activeKey ?? inner);

  const select = (key: string) => {
    if (activeKey === undefined) inner = key;
    onChange?.(key);
  };

  const roving = new RovingFocus({
    itemSelector: "[role='tab']",
    orientation: "horizontal",
    onMove: (_index, item) => {
      const key = item.getAttribute("data-key");
      if (key) select(key);
    },
  });

  const hasPanels = $derived(items.some((item) => item.content !== undefined));
  const isSelected = (item: TabItem) => item.key === current;
</script>

<section class={cx("ax-tabs", className)}>
  <div
    role="tablist"
    tabindex={-1}
    class="ax-tabs__list"
    onkeydown={(e) => roving.keydown(e, e.currentTarget)}
  >
    {#each items as item (item.key)}
      <button
        type="button"
        role="tab"
        data-key={item.key}
        id={`${baseId}-tab-${item.key}`}
        aria-selected={isSelected(item)}
        aria-controls={item.content !== undefined ? `${baseId}-panel-${item.key}` : undefined}
        tabindex={isSelected(item) ? 0 : -1}
        class={cx("ax-tabs__tab", isSelected(item) && "is-active")}
        disabled={item.disabled}
        onclick={() => select(item.key)}
      >
        {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
      </button>
    {/each}
  </div>
  {#if hasPanels}
    {#each items as item (item.key)}
      {#if item.content !== undefined}
        <div
          role="tabpanel"
          id={`${baseId}-panel-${item.key}`}
          aria-labelledby={`${baseId}-tab-${item.key}`}
          hidden={item.key !== current}
          tabindex={0}
          class="ax-tabs__panel"
        >
          {#if typeof item.content === "string"}{item.content}{:else}{@render item.content()}{/if}
        </div>
      {/if}
    {/each}
  {/if}
</section>
