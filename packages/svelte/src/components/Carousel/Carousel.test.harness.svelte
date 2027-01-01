<script lang="ts">
  /** 测试夹具：Carousel（幻灯片内容经 snippet 数组传入） */
  import Carousel from "./Carousel.svelte";

  interface Props {
    ariaLabel?: string;
    autoplay?: boolean;
    showArrows?: boolean;
    interval?: number;
    onChange?: (index: number) => void;
    /** 只渲染 1 张 */
    single?: boolean;
  }

  let { ariaLabel = "画卷轮播", autoplay, showArrows, interval, onChange, single }: Props = $props();

  const args = $derived({
    ...(autoplay !== undefined ? { autoplay } : {}),
    ...(showArrows !== undefined ? { showArrows } : {}),
    ...(interval !== undefined ? { interval } : {}),
    ...(onChange !== undefined ? { onChange } : {}),
  });
</script>

{#snippet s1()}<div>第一张</div>{/snippet}
{#snippet s2()}<div>第二张</div>{/snippet}
{#snippet s3()}<div>第三张</div>{/snippet}

{#if single}
  <Carousel {ariaLabel} slides={[s1]} {...args} />
{:else}
  <Carousel {ariaLabel} slides={[s1, s2, s3]} {...args} />
{/if}
