/**
 * AvatarGroup · 组内重叠 8px，最多 4 个 + 计数（+N 等宽计数）。
 * 通过 provide 向未指定 size 的子头像注入统一尺寸（getter 保持响应式）。
 * 用渲染函数实现：需要扁平化插槽 vnode 并控制渲染顺序。
 */
import { Comment, Fragment, computed, type VNode, defineComponent, h, inject, provide } from "vue";
import type { ComputedRef } from "vue";
import { cx } from "../../utils";
import type { AvatarSize } from "./Avatar.vue";

export const AVATAR_GROUP_SIZE_KEY = "axAvatarGroupSize";

export interface AvatarGroupProps {
  /** 最多展示的头像数，默认 4；超出折叠为 +N 计数 */
  max?: number;
  /** 统一注入未指定 size 的子头像 */
  size?: AvatarSize;
  className?: string;
}

/** 扁平化插槽 vnode：跳过注释节点，展开 Fragment，过滤空值 */
function flattenSlots(nodes: readonly VNode[], out: VNode[] = []): VNode[] {
  for (const node of nodes) {
    if (node === null || typeof node !== "object") continue;
    if (node.type === Comment) continue;
    if (node.type === Fragment && Array.isArray(node.children)) {
      flattenSlots(node.children as VNode[], out);
      continue;
    }
    out.push(node);
  }
  return out;
}

export const AvatarGroup = defineComponent({
  name: "AvatarGroup",
  props: {
    max: { type: Number, default: 4 },
    size: { type: String as () => AvatarSize | undefined, default: undefined },
    className: { type: String, default: undefined },
  },
  setup(props, { slots, attrs }) {
    provide(AVATAR_GROUP_SIZE_KEY, () => props.size);
    return () => {
      const avatars = flattenSlots((slots.default?.() ?? []) as VNode[]);
      const shown = avatars.slice(0, props.max);
      const rest = avatars.length - shown.length;
      return h(
        "div",
        { ...attrs, class: cx("ax-avatar-group", props.className, attrs.class as string) },
        [
          ...shown.map((node, index) => h(node, { key: index })),
          rest > 0
            ? h(
                "span",
                { key: "more", class: cx("ax-avatar", "ax-avatar--more", props.size && `ax-avatar--${props.size}`) },
                `+${rest}`,
              )
            : null,
        ],
      );
    };
  },
});

/** 供 Avatar.vue 消费：注入值为 getter 函数，包装成 ComputedRef 保持对 props.size 的响应 */
export function useAvatarGroupSize(): ComputedRef<AvatarSize | undefined> | undefined {
  const getter = inject<(() => AvatarSize | undefined) | undefined>(AVATAR_GROUP_SIZE_KEY, undefined);
  return getter ? computed(getter) : undefined;
}
