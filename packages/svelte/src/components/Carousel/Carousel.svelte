<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface CarouselProps extends Record<string, unknown> {
    /** 幻灯片内容数组，与视觉顺序一致 */
    slides: Snippet[];
    /** 自动播放间隔（ms）；规范底线 5s，传入更小值会被抬到 5000 */
    interval?: number;
    /** 是否自动播放；reduced-motion 环境下强制关闭 */
    autoplay?: boolean;
    /** 是否显示左右箭头 */
    showArrows?: boolean;
    /** 无障碍名称 */
    ariaLabel: string;
    onChange?: (index: number) => void;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Carousel：固定比例容器 + 指示点（4px，当前 action）+ 箭头；
   * 间隔 ≥ 5s 且提供暂停按钮；reduced-motion 关闭自动播放与位移过渡。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let {
    slides,
    interval = 5000,
    autoplay = true,
    showArrows = true,
    ariaLabel,
    onChange,
    class: className,
  }: CarouselProps = $props();

  const count = $derived(slides.length);
  let index = $state(0);
  let paused = $state(false);
  /** 指针悬停在轮播上时暂停自动播放，移出恢复 */
  let hovering = $state(false);
  const reduced =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  function go(next: number) {
    if (count < 2) return;
    const wrapped = ((next % count) + count) % count;
    if (wrapped === index) return;
    index = wrapped;
    onChange?.(wrapped);
  }

  const spinning = $derived(autoplay && !paused && !hovering && !reduced && count > 1);

  $effect(() => {
    if (!spinning) return;
    // index 不进依赖：轮转时定时器不必重置（回调异步执行，读取不触发追踪）
    const timer = window.setInterval(() => go(index + 1), Math.max(5000, interval));
    return () => window.clearInterval(timer);
  });

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
  aria-roledescription="轮播"
  aria-label={ariaLabel}
  class={cx("ax-carousel", className)}
  onkeydown={onKeyDown}
  onmouseenter={() => (hovering = true)}
  onmouseleave={() => (hovering = false)}
>
  <div class="ax-carousel__viewport">
    <div class="ax-carousel__track" style={`transform: translateX(-${index * 100}%)`}>
      {#each slides as slide, i (i)}
        <div
          role="group"
          aria-roledescription="幻灯片"
          aria-label={`${i + 1} / ${count}`}
          aria-hidden={i !== index || undefined}
          class="ax-carousel__slide"
        >
          {@render slide()}
        </div>
      {/each}
    </div>
    {#if showArrows && count > 1}
      <button
        type="button"
        class="ax-carousel__arrow ax-carousel__arrow--prev ax-hit-area"
        aria-label="上一张"
        onclick={() => go(index - 1)}
      >
        <Icon name="left" size="sm" />
      </button>
      <button
        type="button"
        class="ax-carousel__arrow ax-carousel__arrow--next ax-hit-area"
        aria-label="下一张"
        onclick={() => go(index + 1)}
      >
        <Icon name="right" size="sm" />
      </button>
    {/if}
  </div>
  {#if count > 1}
    <div class="ax-carousel__meta">
      <div class="ax-carousel__dots" role="tablist" aria-label="选择幻灯片">
        {#each slides as _, i (i)}
          <button
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`第 ${i + 1} 张`}
            class={cx("ax-carousel__dot", { "ax-carousel__dot--current": i === index })}
            onclick={() => go(i)}
          >
            <span aria-hidden="true" class="ax-carousel__dot-mark"></span>
          </button>
        {/each}
      </div>
      {#if autoplay && !reduced}
        <button
          type="button"
          class="ax-carousel__pause ax-hit-area"
          aria-pressed={paused}
          aria-label={paused ? "播放轮播" : "暂停轮播"}
          onclick={() => (paused = !paused)}
        >
          <Icon name={paused ? "play" : "pause"} size="sm" />
        </button>
      {/if}
    </div>
  {/if}
</section>
