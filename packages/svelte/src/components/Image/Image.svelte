<script module lang="ts">
  export interface ImageProps extends Record<string, unknown> {
    src: string;
    /** 必填替代文本 */
    alt: string;
    /** 固定比例（CSS aspect-ratio 值），缺省 16 / 9；固定比例容器防抖动 */
    ratio?: string;
    /** 点击原图弹出预览，默认 true */
    preview?: boolean;
    class?: string;
  }

  type Status = "loading" | "loaded" | "failed";
</script>

<script lang="ts">
  /**
   * Image：固定比例容器防抖动；加载中占位、失败 = 同比例 1px 虚线框 +
   * 「加载失败 · 点击重试」；必须 alt；点击原图弹出预览（Modal）。
   */
  import Icon from "../Icon/Icon.svelte";
  import Modal from "../Modal/Modal.svelte";
  import { cx } from "../../utils";

  let { src, alt, ratio, preview = true, class: className }: ImageProps = $props();

  let status = $state<Status>("loading");
  let attempt = $state(0);
  let previewing = $state(false);

  function retry() {
    status = "loading";
    attempt += 1;
  }

  const containerStyle = $derived(ratio ? `aspect-ratio: ${ratio}` : "");
</script>

<span class={cx("ax-image", className)} style={containerStyle}>
  {#if status === "failed"}
    <button type="button" class="ax-image__retry" onclick={retry} aria-label={`加载失败，点击重试：${alt}`}>
      <Icon name="refresh" size="lg" className="ax-image__retry-mark" />
      <span class="ax-image__retry-text">加载失败 · 点击重试</span>
    </button>
  {:else}
    <!-- 加载中占位：固定比例内 surface-muted 垫底，防抖动 -->
    {#if status === "loading"}
      <span aria-hidden="true" class="ax-image__placeholder"></span>
    {/if}
    {#key attempt}
      <img
        {src}
        {alt}
        class={cx("ax-image__img", { "ax-image__img--loaded": status === "loaded" })}
        onload={() => (status = "loaded")}
        onerror={() => (status = "failed")}
      />
    {/key}
    {#if preview && status === "loaded"}
      <button
        type="button"
        class="ax-image__open ax-hit-area"
        aria-haspopup="dialog"
        aria-expanded={previewing}
        aria-label={`查看大图：${alt}`}
        onclick={() => (previewing = true)}
      >
        <Icon name="expand" size="sm" className="ax-image__open-mark" />
      </button>
    {/if}
  {/if}
  <Modal open={previewing} title="预览" onCancel={() => (previewing = false)} className="ax-image__modal">
    <img {src} {alt} class="ax-image__preview-img" />
  </Modal>
</span>
