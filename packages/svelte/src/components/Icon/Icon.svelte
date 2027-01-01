<script module lang="ts">
  import type { ControlSize } from "../../types";

  export interface IconProps extends Record<string, unknown> {
    name: IconName;
    /** 显示尺寸：sm 16 / md 20 / lg 24，默认 md */
    size?: ControlSize;
    class?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: SVGSVGElement | null;
  }
</script>

<script lang="ts">
  /**
   * 内置线描图标：24 网格、1px 描边、跟随文字颜色（currentColor）。
   * 用 vector-effect 让描边在任何显示尺寸下都保持 1px，符合「一律 1px」的规范。
   * 默认 aria-hidden（装饰性）；传入 aria-label 时成为带名称的图像。
   */
  import { cx } from "../../utils";
  import { PATHS, type IconName } from "./names";

  let { name, size = "md", class: className, ref = $bindable(null), ...rest }: IconProps = $props();

  const labelled = $derived(Boolean(rest["aria-label"] || rest["aria-labelledby"]));
  // 「F 前缀」表示实心圆点（填充而非描边）
  const shapes = $derived(
    PATHS[name].map((d, i) =>
      d.startsWith("F")
        ? { key: `${i}-${d}`, kind: "dot" as const, cx: d.slice(1).split(" ")[0] ?? "0", cy: d.slice(1).split(" ")[1] ?? "0" }
        : { key: `${i}-${d}`, kind: "path" as const, d },
    ),
  );
</script>

<svg
  bind:this={ref}
  {...rest}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1"
  stroke-linecap="round"
  stroke-linejoin="round"
  role={labelled ? "img" : undefined}
  aria-hidden={labelled ? undefined : true}
  focusable="false"
  class={cx("ax-icon", `ax-icon--${size}`, className)}
>
  {#each shapes as s (s.key)}
    {#if s.kind === "dot"}
      <circle cx={s.cx} cy={s.cy} r="1.5" fill="currentColor" stroke="none" />
    {:else}
      <path d={s.d} vector-effect="non-scaling-stroke" />
    {/if}
  {/each}
</svg>
