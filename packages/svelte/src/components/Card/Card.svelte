<script module lang="ts">
  import type { Snippet } from "svelte";

  export type CardPad = "sm" | "md" | "lg";
  export type CardActionsLayout = "start" | "between" | "equal";

  export interface CardProps {
    /** 标题：宋体 18 */
    title?: Snippet;
    /** 标题行右侧内容（操作链接 / 辅助文字）；与标题同基线排布 */
    extra?: Snippet;
    /** 封面：顶部 16:9 通栏 */
    cover?: Snippet;
    /** 内边距档位：sm 20 / md 24 / lg 48，默认 md */
    pad?: CardPad;
    /** 操作行：1px 上边 + 12px 文字按钮，最多 3 个 */
    actions?: Snippet[];
    /** 操作行布局：start 左对齐（默认）/ between 两端对齐 / equal 均分且带 1px 竖线分隔 */
    actionsLayout?: CardActionsLayout;
    /** 整卡可点：悬停提示可交互，提供焦点样式与 button role */
    onclick?: (event: MouseEvent) => void;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Card · 1px 边 + 2px 圆角 + surface，不投影；整卡可点时须可聚焦 */
  import { cx } from "../../utils";

  let {
    title,
    extra,
    cover,
    pad = "md",
    actions,
    actionsLayout = "start",
    onclick,
    class: className,
    children,
  }: CardProps = $props();

  const clickable = $derived(typeof onclick === "function");
  const shownActions = $derived(actions?.slice(0, 3) ?? []);
  const hasHead = $derived(Boolean(title || extra));

  function handleKeydown(event: KeyboardEvent) {
    if (!clickable) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onclick?.(event as unknown as MouseEvent);
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class={cx("ax-card", clickable && "ax-card--clickable", className)}
  role={clickable ? "button" : undefined}
  tabindex={clickable ? 0 : undefined}
  onclick={clickable ? onclick : undefined}
  onkeydown={clickable ? handleKeydown : undefined}
>
  {#if cover}<div class="ax-card__cover">{@render cover()}</div>{/if}
  <div class={cx("ax-card__body", pad !== "md" && `ax-card__body--${pad}`)}>
    {#if hasHead}
      <div class="ax-card__head">
        {#if title}<h3 class="ax-card__title">{@render title()}</h3>{/if}
        {#if extra}<div class="ax-card__extra">{@render extra()}</div>{/if}
      </div>
    {/if}
    {#if children}<div class="ax-card__text">{@render children()}</div>{/if}
  </div>
  {#if shownActions.length > 0}
    <div class={cx("ax-card__actions", actionsLayout !== "start" && `ax-card__actions--${actionsLayout}`)}>
      {#each shownActions as action, index (index)}
        <span>{@render action()}</span>
      {/each}
    </div>
  {/if}
</div>
