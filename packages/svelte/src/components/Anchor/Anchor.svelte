<script module lang="ts">
  export interface AnchorItem {
    /** 唯一标识，同时作为联动高亮的回调值 */
    key: string;
    title: string;
    /** 目标区块的选择器或「#id」；传入 id 的元素需存在于文档中 */
    href: string;
    /** 二级条目（层级 ≤ 2） */
    children?: AnchorItem[];
  }

  export interface AnchorProps extends Record<string, unknown> {
    items: AnchorItem[];
    /** 无障碍名称 */
    ariaLabel?: string;
    /** 联动高亮变化时回调（滚动监听与点击都会触发） */
    onChange?: (key: string) => void;
    class?: string;
  }

  /** 认为滚动位置已进入某个区块的偏移量（JS 逻辑值，不属于样式 token） */
  const SPY_OFFSET = 88;

  export function flattenAnchor(items: AnchorItem[]): AnchorItem[] {
    return items.flatMap((item) => [item, ...(item.children ? flattenAnchor(item.children) : [])]);
  }

  function targetOf(item: AnchorItem): HTMLElement | null {
    const selector = item.href.startsWith("#") ? item.href.slice(1) : item.href;
    if (!selector) return null;
    return document.getElementById(selector);
  }
</script>

<script lang="ts">
  /**
   * Anchor：侧边目录 + 滚动联动高亮。当前项 action 文字 + 1px 左边线；层级 ≤ 2。
   * 点击平滑滚动到目标区块，尊重 prefers-reduced-motion。
   */
  import { cx } from "../../utils";

  let { items, ariaLabel = "页面目录", onChange, class: className }: AnchorProps = $props();

  const flat = $derived(flattenAnchor(items));
  // svelte-ignore state_referenced_locally
  let current = $state(flattenAnchor(items)[0]?.key ?? "");
  /** 非响应式快照：滚动监听闭包里用它比较，避免 effect 追踪 current 导致重跑抢高亮 */
  // svelte-ignore state_referenced_locally
  let currentRef = current;

  // 滚动联动：取视口顶部偏移以上最后一个区块；一个都没进入时取第一个
  $effect(() => {
    if (!flat.length) return;
    const onScroll = () => {
      let next = flat[0]!.key;
      for (const item of flat) {
        const el = targetOf(item);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= SPY_OFFSET) next = item.key;
        else break;
      }
      if (next !== currentRef) {
        current = next;
        currentRef = next;
        onChange?.(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  function goTo(item: AnchorItem, event: MouseEvent) {
    const el = targetOf(item);
    if (!el) return;
    event.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    if (item.key !== currentRef) {
      current = item.key;
      currentRef = item.key;
      onChange?.(item.key);
    }
  }
</script>

{#snippet renderItem(item: AnchorItem, level: 1 | 2)}
  <li class="ax-anchor__item">
    <a
      href={item.href}
      aria-current={current === item.key || undefined}
      class={cx("ax-anchor__link", `ax-anchor__link--l${level}`, {
        "ax-anchor__link--current": current === item.key,
      })}
      onclick={(event) => goTo(item, event)}
    >
      {item.title}
    </a>
    {#if item.children?.length}
      <ol class="ax-anchor__list ax-anchor__list--sub">
        {#each item.children as child (child.key)}
          {@render renderItem(child, 2)}
        {/each}
      </ol>
    {/if}
  </li>
{/snippet}

<nav aria-label={ariaLabel} class={cx("ax-anchor", className)}>
  <ol class="ax-anchor__list">
    {#each items as item (item.key)}
      {@render renderItem(item, 1)}
    {/each}
  </ol>
</nav>
