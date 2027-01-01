<script setup lang="ts">
/**
 * Form：单列优先（≥768 可两列）；字段间距 20、分组 32；
 * 提交校验全部，未通过时滚动并聚焦首个错误控件。
 * 失焦校验格式由输入控件与调用方在 blur 时完成，Form 不拦截。
 */
import { ref } from "vue";
import { cx } from "../../utils";

export interface FormProps {
  /** 提交时全量校验：返回以控件 id/name 为键的错误表，空对象表示通过 */
  validate?: (values: Record<string, string>) => Record<string, string>;
  /** ≥768px 起两列排布（默认单列） */
  twoColumns?: boolean;
  /** 必填图例，默认「＊ 为必填项」；传 false 关闭 */
  legend?: string | false;
}

const props = withDefaults(defineProps<FormProps>(), { twoColumns: false });

const emit = defineEmits<{
  submit: [values: Record<string, string>];
  invalidSubmit: [errors: Record<string, string>];
}>();

const rootRef = ref<HTMLFormElement | null>(null);

function handleSubmit(event: Event) {
  event.preventDefault();
  const form = rootRef.value;
  if (!form) return;
  const values: Record<string, string> = {};
  for (const [key, entry] of new FormData(form).entries()) {
    if (typeof entry === "string") values[key] = entry;
  }
  const errors = props.validate?.(values) ?? {};
  const failed = Object.keys(errors).length > 0;
  if (failed) {
    emit("invalidSubmit", errors);
    // 滚动并聚焦首个错误控件
    const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (firstInvalid) {
      if (typeof firstInvalid.scrollIntoView === "function") {
        firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      firstInvalid.focus({ preventScroll: true });
    }
    return;
  }
  emit("submit", values);
}
</script>

<template>
  <form
    ref="rootRef"
    :class="cx('ax-form', { 'ax-form--two-columns': props.twoColumns }, $attrs.class as string)"
    novalidate
    @submit="handleSubmit"
  >
    <p v-if="props.legend !== false" class="ax-form__legend">{{ props.legend ?? "＊ 为必填项" }}</p>
    <div class="ax-form__body"><slot /></div>
  </form>
</template>
