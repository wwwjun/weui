<script module lang="ts">
  export interface BackTopProps extends Record<string, unknown> {
    /** 滚动超过该值（px）时出现，默认 400 */
    visibilityHeight?: number;
    /** 滚动容器 getter；缺省跟随视口（window）。传入元素时监听其滚动、点击回滚该容器（配合外层 position:relative，覆盖定位改为 absolute） */
    target?: () => HTMLElement;
    onClick?: () => void;
    class?: string;
  }

  /** 是否偏好减少动效（JS 侧判断，CSS 侧另有媒体查询） */
  function prefersReducedMotion(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }
</script>

<script lang="ts">
  /**
   * BackTop：40px 方框按钮 + 上箭头；滚动 > 400px 出现；固定右下 24；
   * 出现/消失只用透明度；点击平滑回顶，reduced-motion 直接跳顶。
   * 传 target 后监听指定容器（用于文档/页面内局部滚动演示）。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let { visibilityHeight = 400, target, onClick, class: className }: BackTopProps = $props();

  let visible = $state(false);

  $effect(() => {
    const container = target?.();
    const getScrollTop = () => (container ? container.scrollTop : window.scrollY);
    const onScroll = () => (visible = getScrollTop() > visibilityHeight);
    onScroll();
    const node: HTMLElement | Window = container ?? window;
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  });

  function goTop() {
    const container = target?.();
    const behavior = prefersReducedMotion() ? ("auto" as const) : ("smooth" as const);
    if (container) container.scrollTo({ top: 0, behavior });
    else window.scrollTo({ top: 0, behavior });
    onClick?.();
  }
</script>

<button
  type="button"
  aria-label="回到顶部"
  aria-hidden={!visible || undefined}
  tabindex={visible ? 0 : -1}
  class={cx("ax-backtop", "ax-hit-area", { "ax-backtop--hidden": !visible }, className)}
  onclick={goTop}
>
  <Icon name="arrow-up" />
</button>
