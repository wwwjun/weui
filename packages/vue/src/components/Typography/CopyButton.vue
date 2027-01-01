<script setup lang="ts">
/**
 * CopyButton · 12px 文字按钮，点击写剪贴板并给出文字反馈（悬停转 action）。
 * 反馈计时器连点时重置，卸载时清理。
 */
import { onUnmounted, ref } from "vue";

export interface CopyButtonProps {
  /** 被复制的内容 */
  text: string;
}

const props = defineProps<CopyButtonProps>();

const copied = ref(false);
let copiedTimer: number | null = null;

onUnmounted(() => {
  if (copiedTimer !== null) window.clearTimeout(copiedTimer);
});

function onClick() {
  if (!props.text) return;
  navigator.clipboard?.writeText(props.text).then(
    () => {
      if (copiedTimer !== null) window.clearTimeout(copiedTimer);
      copied.value = true;
      copiedTimer = window.setTimeout(() => {
        copiedTimer = null;
        copied.value = false;
      }, 2000);
    },
    () => {
      /* 剪贴板不可用时保持原状，不假装复制成功 */
    },
  );
}
</script>

<template>
  <button type="button" class="ax-typography__copy" :aria-label="copied ? '已复制' : '复制'" @click="onClick">
    {{ copied ? "已复制" : "复制" }}
  </button>
</template>
