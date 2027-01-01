/**
 * Carousel · 轮播（Vue 版，渲染函数实现：slides 接收 VNode 数组原样渲染）：
 * 固定比例容器 + 指示点（4px，当前 action）+ 箭头；
 * 间隔 ≥ 5s 且提供暂停按钮；reduced-motion 关闭自动播放与位移过渡。
 */
import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType, type VNode } from "vue";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";

export interface CarouselProps {
  /** 自动播放间隔（ms）；规范底线 5s，传入更小值会被抬到 5000 */
  interval?: number;
  /** 是否自动播放；reduced-motion 环境下强制关闭 */
  autoplay?: boolean;
  /** 是否显示左右箭头 */
  showArrows?: boolean;
  /** 无障碍名称 */
  ariaLabel: string;
  className?: string;
}

export const Carousel = defineComponent({
  name: "Carousel",
  props: {
    /** 幻灯片内容数组（VNode），与视觉顺序一致 */
    slides: { type: Array as PropType<VNode[]>, required: true },
    interval: { type: Number, default: 5000 },
    autoplay: { type: Boolean, default: true },
    showArrows: { type: Boolean, default: true },
    ariaLabel: { type: String, required: true },
    className: { type: String, default: undefined },
  },
  emits: ["change"],
  setup(props, { emit }) {
    const count = computed(() => props.slides.length);
    const index = ref(0);
    const paused = ref(false);
    /** 指针悬停在轮播上时暂停自动播放，移出恢复 */
    const hovering = ref(false);
    const reduced =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false;

    function go(next: number) {
      if (count.value < 2) return;
      const wrapped = ((next % count.value) + count.value) % count.value;
      if (wrapped === index.value) return;
      index.value = wrapped;
      emit("change", wrapped);
    }

    const spinning = computed(
      () => props.autoplay && !paused.value && !hovering.value && !reduced && count.value > 1,
    );

    let timer: number | undefined;

    function stopTimer() {
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    }

    // index 不进依赖：轮转时定时器不必重置
    watch(
      [spinning, () => props.interval, count],
      () => {
        stopTimer();
        if (!spinning.value) return;
        timer = window.setInterval(() => go(index.value + 1), Math.max(5000, props.interval));
      },
      { immediate: true },
    );
    onBeforeUnmount(stopTimer);
    // 兜底：SSR/无 DOM 环境下不需要清理
    onMounted(() => {
      if (timer === undefined && spinning.value) {
        timer = window.setInterval(() => go(index.value + 1), Math.max(5000, props.interval));
      }
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(index.value - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(index.value + 1);
      }
    }

    return () => {
      const total = count.value;
      const children: VNode[] = [];

      const slideChildren = props.slides.map((slide, i) =>
        h(
          "div",
          {
            key: i,
            role: "group",
            "aria-roledescription": "幻灯片",
            "aria-label": `${i + 1} / ${total}`,
            "aria-hidden": i !== index.value || undefined,
            class: "ax-carousel__slide",
          },
          [slide],
        ),
      );

      children.push(
        h("div", { class: "ax-carousel__viewport" }, [
          h("div", { class: "ax-carousel__track", style: { transform: `translateX(-${index.value * 100}%)` } }, slideChildren),
          ...(props.showArrows && total > 1
            ? [
                h(
                  "button",
                  {
                    type: "button",
                    class: "ax-carousel__arrow ax-carousel__arrow--prev ax-hit-area",
                    "aria-label": "上一张",
                    onClick: () => go(index.value - 1),
                  },
                  [h(Icon, { name: "left", size: "sm" })],
                ),
                h(
                  "button",
                  {
                    type: "button",
                    class: "ax-carousel__arrow ax-carousel__arrow--next ax-hit-area",
                    "aria-label": "下一张",
                    onClick: () => go(index.value + 1),
                  },
                  [h(Icon, { name: "right", size: "sm" })],
                ),
              ]
            : []),
        ]),
      );

      if (total > 1) {
        children.push(
          h("div", { class: "ax-carousel__meta" }, [
            h(
              "div",
              { class: "ax-carousel__dots", role: "tablist", "aria-label": "选择幻灯片" },
              props.slides.map((_, i) =>
                h(
                  "button",
                  {
                    key: i,
                    type: "button",
                    role: "tab",
                    "aria-selected": i === index.value,
                    "aria-label": `第 ${i + 1} 张`,
                    class: cx("ax-carousel__dot", { "ax-carousel__dot--current": i === index.value }),
                    onClick: () => go(i),
                  },
                  [h("span", { "aria-hidden": "true", class: "ax-carousel__dot-mark" })],
                ),
              ),
            ),
            props.autoplay && !reduced
              ? h(
                  "button",
                  {
                    type: "button",
                    class: "ax-carousel__pause ax-hit-area",
                    "aria-pressed": paused.value,
                    "aria-label": paused.value ? "播放轮播" : "暂停轮播",
                    onClick: () => {
                      paused.value = !paused.value;
                    },
                  },
                  [h(Icon, { name: paused.value ? "play" : "pause", size: "sm" })],
                )
              : null,
          ]),
        );
      }

      return h(
        "section",
        {
          role: "region",
          "aria-roledescription": "轮播",
          "aria-label": props.ariaLabel,
          class: cx("ax-carousel", props.className),
          onKeydown: onKeyDown,
          // 多词事件必须与 DOM 事件名一致的小写拼写（onMouseEnter 会被 hyphenate 失效）
          onMouseenter: () => {
            hovering.value = true;
          },
          onMouseleave: () => {
            hovering.value = false;
          },
        },
        children,
      );
    };
  },
});
