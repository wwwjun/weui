<script module lang="ts">
  export interface RateProps extends Record<string, unknown> {
    /** 当前值（整星） */
    value?: number;
    defaultValue?: number;
    onChange?: (value: number, prev: number) => void;
    /** 可访问名称 */
    ariaLabel?: string;
    /** 自定义文字结果渲染；默认 `4.0 / 5` 等宽 */
    renderText?: (value: number, max: number) => string;
    /** 星数，默认 5 */
    max?: number;
    /** 只读展示 */
    readOnly?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Rate：5 个线性图形 + 文字结果（如 `4.0 / 5`）；选中 action（实心填充，未选空心轮廓，
   * 不只靠颜色）；←/→ 调整评分，焦点随值移动。
   */
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { value: valueProp, defaultValue, onChange, ariaLabel, renderText, max = 5, readOnly = false, class: className }: RateProps = $props();

  const value = useControllableState<number | undefined>({
    get value() {
      return valueProp;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultValue ?? 0,
    onChange: (next, prev) => onChange?.(next ?? 0, prev ?? 0),
  });

  /** 悬停预览：划过到第 n 颗时预览 n 星，离开恢复实际值 */
  let hovered = $state<number | null>(null);
  let starsEl = $state<HTMLDivElement | null>(null);

  const current = $derived(value.value ?? 0);
  const shown = $derived(hovered ?? current);
  const text = $derived(renderText ? renderText(shown, max) : `${shown.toFixed(1)} / ${max}`);

  function focusStar(star: number) {
    const stars = starsEl?.querySelectorAll<HTMLElement>(".ax-rate__star");
    stars?.[Math.min(Math.max(star - 1, 0), max - 1)]?.focus();
  }

  function adjust(delta: number) {
    const next = Math.min(max, Math.max(0, current + delta));
    value.set(next);
    focusStar(next);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (readOnly || event.defaultPrevented) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        event.preventDefault();
        adjust(1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        event.preventDefault();
        adjust(-1);
        break;
      case "Home":
        event.preventDefault();
        value.set(0);
        break;
      case "End":
        event.preventDefault();
        value.set(max);
        focusStar(max);
        break;
    }
  }
</script>

<div class={cx("ax-rate", className)}>
  <div
    bind:this={starsEl}
    role={readOnly ? "img" : "radiogroup"}
    aria-label={ariaLabel ?? (readOnly ? `评分 ${text}` : "评分")}
    aria-valuenow={readOnly ? current : undefined}
    class="ax-rate__stars"
    onkeydown={handleKeyDown}
    onmouseleave={() => (hovered = null)}
  >
    {#each Array.from({ length: max }, (_, index) => index + 1) as star (star)}
      {#if readOnly}
        <span
          data-testid="ax-rate-star"
          class={cx("ax-rate__star", "ax-rate__star--readonly", { "ax-rate__star--filled": shown >= star })}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" class="ax-rate__star-svg">
            <path
              d="M12 3.5l2.6 5.6 6.1 0.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-0.8z"
              fill={shown >= star ? "currentColor" : "none"}
              stroke="currentColor"
              stroke-width="1"
              vector-effect="non-scaling-stroke"
              stroke-linejoin="round"
            />
          </svg>
        </span>
      {:else}
        <!-- svelte-ignore a11y_interactive_supports_focus -->
        <button
          type="button"
          role="radio"
          aria-checked={current === star}
          aria-label={`${star} 星`}
          tabindex={current === star ? 0 : -1}
          data-testid="ax-rate-star"
          class={cx("ax-rate__star", { "ax-rate__star--filled": shown >= star })}
          onclick={() => value.set(star)}
          onmouseenter={() => (hovered = star)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" class="ax-rate__star-svg">
            <path
              d="M12 3.5l2.6 5.6 6.1 0.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-0.8z"
              fill={shown >= star ? "currentColor" : "none"}
              stroke="currentColor"
              stroke-width="1"
              vector-effect="non-scaling-stroke"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      {/if}
    {/each}
  </div>
  <span class="ax-rate__text">{text}</span>
</div>
