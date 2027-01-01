<script lang="ts">
/** 状态圆点：success / warning / danger；不承载唯一信息 */
export type AvatarStatus = "success" | "warning" | "danger";
export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  /** sm 24 / md 32 / lg 40，默认 md */
  size?: AvatarSize;
  /** 头像图 URL；加载失败回退到首字 */
  src?: string;
  /** 图片替代文本；无 src 时可读出文字 */
  alt?: string;
  /** 右上角状态圆点（8px + 2px surface 外圈） */
  status?: AvatarStatus;
}
</script>

<script setup lang="ts">
/**
 * Avatar · 24 / 32 / 40 圆形；无图用姓氏单字（surface-muted 底）；图片加载失败回退首字。
 * 在 AvatarGroup 内且未指定 size 时，继承组的统一 size（provide/inject）。
 */
import { computed, ref, useAttrs, useSlots } from "vue";
import { cx } from "../../utils";
import { useAvatarGroupSize } from "./AvatarGroup";

defineOptions({ inheritAttrs: false });

const props = defineProps<AvatarProps>();
const attrs = useAttrs();
const slots = useSlots();

const failed = ref(false);
const groupSize = useAvatarGroupSize();
const effectiveSize = computed(() => props.size ?? groupSize?.value ?? "md");
const showImg = computed(() => Boolean(props.src) && !failed.value);

/** 与 React 版对齐：纯字符串 / 数字取首字；其余内容原样渲染 */
const initial = computed<string | null>(() => {
  const nodes: unknown[] = slots.default?.() ?? [];
  for (const node of nodes) {
    if (typeof node === "string" && node.length > 0) return node.charAt(0);
    if (typeof node === "object" && node !== null && "children" in node) {
      const children = (node as { children?: unknown }).children;
      if (typeof children === "string" || typeof children === "number") {
        const text = String(children);
        if (text.length > 0) return text.charAt(0);
      }
    }
  }
  return null;
});
</script>

<template>
  <span :class="cx('ax-avatar', `ax-avatar--${effectiveSize}`, attrs.class as string)">
    <img v-if="showImg" class="ax-avatar__img" :src="props.src" :alt="props.alt ?? ''" @error="failed = true" />
    <span v-else class="ax-avatar__initial">
      <template v-if="initial !== null">{{ initial }}</template>
      <slot v-else />
    </span>
    <span v-if="props.status" :class="cx('ax-avatar__dot', `ax-avatar__dot--${props.status}`)" aria-hidden="true" />
  </span>
</template>
