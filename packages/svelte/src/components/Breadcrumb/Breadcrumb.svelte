<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface BreadcrumbItem {
    key?: string;
    title: string | Snippet;
    /** 传 href 渲染为链接 */
    href?: string;
    onClick?: (event: MouseEvent) => void;
  }

  export interface BreadcrumbProps extends Record<string, unknown> {
    items: BreadcrumbItem[];
    /** 折叠阈值：超过该级数用「…」折叠中间层级，默认 4 */
    collapseAfter?: number;
    /** 「…」按钮的可访问名称 */
    expandLabel?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Breadcrumb · 12px；当前页 aria-current="page" 不可点；
   * 超 4 级折叠中间层级为「…」展开按钮，点击展开全部。
   */
  import { cx } from "../../utils";

  let { items, collapseAfter = 4, expandLabel = "展开被折叠的层级", class: className }: BreadcrumbProps = $props();

  let expanded = $state(false);
  // 折叠需真正隐藏到中间层级（首项 + … + 末两项至少 4 级才有意义），否则全量展示
  const collapsible = $derived(items.length > collapseAfter && items.length >= 4 && !expanded);

  const shown = $derived(
    collapsible ? [items[0]!, null, ...items.slice(Math.max(1, items.length - 2))] : items,
  );
  const last = $derived(items[items.length - 1]);
</script>

<nav aria-label="面包屑" class={cx("ax-breadcrumb", className)}>
  <ol class="ax-breadcrumb__list">
    {#each shown as item, index (item === null ? "collapsed" : (item.key ?? String(index)))}
      {#if item === null}
        <li class="ax-breadcrumb__item">
          <button
            type="button"
            class="ax-breadcrumb__link ax-breadcrumb__expand"
            aria-expanded={false}
            aria-label={expandLabel}
            onclick={() => (expanded = true)}
          >
            …
          </button>
        </li>
      {:else}
        <li class="ax-breadcrumb__item">
          {#if item === last}
            <span class="ax-breadcrumb__current" aria-current="page">
              {#if typeof item.title === "string"}{item.title}{:else}{@render item.title()}{/if}
            </span>
          {:else if item.href}
            <a class="ax-breadcrumb__link" href={item.href} onclick={(e) => item.onClick?.(e)}>
              {#if typeof item.title === "string"}{item.title}{:else}{@render item.title()}{/if}
            </a>
          {:else}
            <button type="button" class="ax-breadcrumb__link" onclick={(e) => item.onClick?.(e)}>
              {#if typeof item.title === "string"}{item.title}{:else}{@render item.title()}{/if}
            </button>
          {/if}
        </li>
      {/if}
    {/each}
  </ol>
</nav>
