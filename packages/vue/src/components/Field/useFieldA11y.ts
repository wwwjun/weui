import { computed, toValue, useId } from "vue";
import type { MaybeRefOrGetter } from "vue";
import { resolveFieldA11y, type FieldA11y, type FieldIds } from "@weui-skill/core";

export type { FieldA11y, FieldIds };

/**
 * useFieldA11y · 输入类组件共用：生成帮助 / 错误 / 计数三个文案节点的 id，
 * 并算出控件需要的 aria-invalid 与 aria-describedby。
 * error / helperText / over 支持值或 getter，保持响应式；
 * 推导规则在 @weui-skill/core（resolveFieldA11y），三库共享同一份。
 */
export function useFieldA11y(options: {
  error: MaybeRefOrGetter<unknown>;
  helperText: MaybeRefOrGetter<unknown>;
  over: MaybeRefOrGetter<boolean>;
  /** 使用方额外传入的 aria-describedby，原样保留 */
  extraDescribedBy?: MaybeRefOrGetter<string | undefined>;
}) {
  const helperId = useId();
  const errorId = useId();
  const countId = useId();

  const a11y = computed<FieldA11y>(() =>
    resolveFieldA11y({
      helperId,
      errorId,
      countId,
      hasError: Boolean(toValue(options.error)),
      hasHelperText: Boolean(toValue(options.helperText)),
      over: toValue(options.over),
      extraDescribedBy: toValue(options.extraDescribedBy),
    }),
  );

  return a11y;
}
