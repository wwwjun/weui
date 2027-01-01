<script setup lang="ts">
/**
 * Image：固定比例容器防抖动；加载中占位、失败 = 同比例 1px 虚线框 +
 * 「加载失败 · 点击重试」；必须 alt；点击原图弹出预览（Modal）。
 */
import { computed, ref } from "vue";
import Icon from "../Icon/Icon.vue";
import Modal from "../Modal/Modal.vue";
import { cx } from "../../utils";

export interface ImageProps {
  src: string;
  /** 必填替代文本 */
  alt: string;
  /** 固定比例（CSS aspect-ratio 值），缺省 16 / 9；固定比例容器防抖动 */
  ratio?: string;
  /** 点击原图弹出预览，默认 true */
  preview?: boolean;
  className?: string;
}

const props = withDefaults(defineProps<ImageProps>(), {
  ratio: undefined,
  preview: true,
  className: undefined,
});

type Status = "loading" | "loaded" | "failed";

const status = ref<Status>("loading");
const attempt = ref(0);
const previewing = ref(false);

function retry() {
  status.value = "loading";
  attempt.value += 1;
}

const containerStyle = computed(() =>
  props.ratio !== undefined ? { aspectRatio: props.ratio } : undefined,
);
</script>

<template>
  <span :class="cx('ax-image', props.className)" :style="containerStyle">
    <template v-if="status === 'failed'">
      <button type="button" class="ax-image__retry" :aria-label="`加载失败，点击重试：${props.alt}`" @click="retry">
        <Icon name="refresh" size="lg" class="ax-image__retry-mark" />
        <span class="ax-image__retry-text">加载失败 · 点击重试</span>
      </button>
    </template>
    <template v-else>
      <!-- 加载中占位：固定比例内 surface-muted 垫底，防抖动 -->
      <span v-if="status === 'loading'" aria-hidden="true" class="ax-image__placeholder" />
      <!-- attempt 变化强制重挂 img 重试 -->
      <img
        :key="attempt"
        :src="props.src"
        :alt="props.alt"
        :class="cx('ax-image__img', { 'ax-image__img--loaded': status === 'loaded' })"
        @load="status = 'loaded'"
        @error="status = 'failed'"
      />
      <button
        v-if="props.preview && status === 'loaded'"
        type="button"
        class="ax-image__open ax-hit-area"
        aria-haspopup="dialog"
        :aria-expanded="previewing"
        :aria-label="`查看大图：${props.alt}`"
        @click="previewing = true"
      >
        <Icon name="expand" size="sm" class="ax-image__open-mark" />
      </button>
    </template>
    <Modal v-model:open="previewing" class="ax-image__modal">
      <template #title>预览</template>
      <img :src="props.src" :alt="props.alt" class="ax-image__preview-img" />
    </Modal>
  </span>
</template>
