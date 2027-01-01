<script module lang="ts">
  export interface CopyButtonProps {
    /** 被复制的内容 */
    text: string;
  }
</script>

<script lang="ts">
  /** 复制按钮 · 12px 文字按钮，点击写剪贴板并给出文字反馈（悬停转 action） */
  let { text }: CopyButtonProps = $props();

  let copied = $state(false);
  /** 反馈计时器：连点时重置，卸载时清理 */
  let copiedTimer: number | null = null;

  $effect(() => {
    return () => {
      if (copiedTimer !== null) window.clearTimeout(copiedTimer);
    };
  });

  function copy() {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(
      () => {
        if (copiedTimer !== null) window.clearTimeout(copiedTimer);
        copied = true;
        copiedTimer = window.setTimeout(() => {
          copiedTimer = null;
          copied = false;
        }, 2000);
      },
      () => {
        /* 剪贴板不可用时保持原状，不假装复制成功 */
      },
    );
  }
</script>

<button type="button" class="ax-typography__copy" aria-label={copied ? "已复制" : "复制"} onclick={copy}>
  {copied ? "已复制" : "复制"}
</button>
