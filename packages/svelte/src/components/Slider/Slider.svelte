<script module lang="ts">
  export interface SliderProps extends Record<string, unknown> {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    /** 最小值，默认 0 */
    min?: number;
    /** 最大值，默认 100 */
    max?: number;
    /** 步长，默认 1 */
    step?: number;
    /** 分档刻度：轨道下 12px 刻度，首尾对齐端点 */
    marks?: number[];
    disabled?: boolean;
    ariaLabel?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Slider：轨道 2px、已选段 action；滑钮 16px 方形；右侧等宽当前值；
   * 有分档时轨道下显示 12px 刻度（首尾对齐端点）；←/→、Home/End。
   */
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { value: valueProp, defaultValue, onChange, min = 0, max = 100, step = 1, marks, disabled = false, ariaLabel, class: className }: SliderProps = $props();

  const value = useControllableState<number>({
    get value() {
      return valueProp;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultValue ?? min,
    onChange: (next) => onChange?.(next),
  });

  let trackEl = $state<HTMLDivElement | null>(null);
  let knobEl = $state<HTMLDivElement | null>(null);

  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const percent = $derived(((value.value - min) / (max - min)) * 100);

  function move(delta: number) {
    if (disabled) return;
    value.set(clamp(value.value + delta));
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (disabled || event.defaultPrevented) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        event.preventDefault();
        move(step);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        event.preventDefault();
        move(-step);
        break;
      case "Home":
        event.preventDefault();
        value.set(min);
        break;
      case "End":
        event.preventDefault();
        value.set(max);
        break;
    }
  }

  // 点击轨道跳转：吸附到最近步长
  function handleTrackPointerDown(event: PointerEvent) {
    if (disabled) return;
    const track = trackEl;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0;
    const raw = min + ratio * (max - min);
    value.set(clamp(Math.round((raw - min) / step) * step + min));
    knobEl?.focus();
  }

  const markTransform = (mark: number) =>
    mark === min ? "none" : mark === max ? "translateX(-100%)" : "translateX(-50%)";
</script>

<div class={cx("ax-slider", { "ax-slider--disabled": disabled }, className)}>
  <div
    bind:this={trackEl}
    role="slider"
    aria-label={ariaLabel}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={value.value}
    aria-disabled={disabled || undefined}
    tabindex={disabled ? -1 : 0}
    class="ax-slider__control"
    onkeydown={handleKeyDown}
    onpointerdown={handleTrackPointerDown}
  >
    <div class="ax-slider__rail"></div>
    <div class="ax-slider__fill" style={`width: ${percent}%`}></div>
    <div bind:this={knobEl} class="ax-slider__knob" style={`left: ${percent}%`}></div>
  </div>
  <span class="ax-slider__value" aria-hidden="true">
    {value.value}
  </span>
  {#if marks !== undefined && marks.length > 0}
    <div class="ax-slider__marks" aria-hidden="true">
      {#each marks as mark (mark)}
        <span
          class={cx("ax-slider__mark", { "ax-slider__mark--passed": value.value >= mark })}
          style={`left: ${((mark - min) / (max - min)) * 100}%; transform: ${markTransform(mark)}`}
        >
          {mark}
        </span>
      {/each}
    </div>
  {/if}
</div>
