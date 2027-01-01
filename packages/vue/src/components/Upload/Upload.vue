<script setup lang="ts">
/**
 * Upload：拖拽区 1px 虚线（唯一虚线强调例外）+ 2px 圆角；文件项 = 名称 + 状态；
 * 失败项带「重试」下划线操作；项间 1px 分隔。
 * v-model:fileList 受控/非受控两用。
 */
import { ref, useAttrs, useId } from "vue";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";

export interface UploadFileItem {
  /** 唯一键 */
  key: string;
  name: string;
  status: "uploading" | "success" | "error";
  /** 失败原因（status=error 时展示） */
  reason?: string;
}

export interface UploadProps {
  /** 提示文案（拖拽区内） */
  hint?: string;
  /** 按钮文案，默认「选择文件」 */
  buttonText?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** 非受控初始文件清单 */
  defaultFileList?: UploadFileItem[];
}

const props = withDefaults(defineProps<UploadProps>(), {
  buttonText: "选择文件",
  multiple: false,
  disabled: false,
  defaultFileList: () => [],
});

defineOptions({ inheritAttrs: false });

const attrs = useAttrs();

const emit = defineEmits<{
  pick: [files: File[]];
  retry: [item: UploadFileItem];
  fileListChange: [list: UploadFileItem[]];
}>();

const model = defineModel<UploadFileItem[]>("fileList");
const innerList = ref<UploadFileItem[]>(props.defaultFileList);

const dragOver = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);
const rootId = useId();

const shownList = () => (model.value !== undefined ? model.value : innerList.value);

function setList(next: UploadFileItem[]) {
  if (model.value === undefined) innerList.value = next;
  emit("fileListChange", next);
}

function pick(files: FileList | null) {
  if (!files || files.length === 0) return;
  const arr = Array.from(files);
  emit("pick", arr);
  const items: UploadFileItem[] = arr.map((file, index) => ({
    key: `${Date.now()}-${index}-${file.name}`,
    name: file.name,
    status: "uploading" as const,
  }));
  const prev = shownList();
  setList(props.multiple ? [...prev, ...items] : items);
  // 选择后重置，确保同一文件可再次选择
  if (inputRef.value) inputRef.value.value = "";
}

function handleDrop(event: DragEvent) {
  event.preventDefault();
  dragOver.value = false;
  if (!props.disabled) pick(event.dataTransfer?.files ?? null);
}
</script>

<template>
  <div :id="(attrs.id as string) ?? undefined" :class="cx('ax-upload', attrs.class as string)" :data-upload-id="rootId">
    <div
      :class="
        cx('ax-upload__drop', {
          'ax-upload__drop--drag': dragOver,
          'ax-upload__drop--disabled': props.disabled,
        })
      "
      data-testid="upload-drop"
      @dragover.prevent="!props.disabled && (dragOver = true)"
      @dragleave="dragOver = false"
      @drop="handleDrop"
    >
      <button
        type="button"
        class="ax-upload__button"
        :disabled="props.disabled"
        @click="inputRef?.click()"
      >
        {{ props.buttonText }}
      </button>
      <span v-if="props.hint !== undefined" class="ax-upload__hint">{{ props.hint }}</span>
      <input
        ref="inputRef"
        type="file"
        :accept="props.accept"
        :multiple="props.multiple"
        :disabled="props.disabled"
        :aria-label="typeof props.hint === 'string' ? props.hint : '选择文件'"
        class="ax-upload__input ax-visually-hidden"
        @change="pick(($event.target as HTMLInputElement).files)"
      />
    </div>
    <ul v-if="shownList().length > 0" class="ax-upload__list">
      <li v-for="item in shownList()" :key="item.key" class="ax-upload__item">
        <Icon name="file" size="sm" aria-hidden="true" />
        <span class="ax-upload__name" :title="item.name">{{ item.name }}</span>
        <span v-if="item.status === 'success'" class="ax-upload__state ax-upload__state--success">
          <Icon name="check" size="sm" aria-hidden="true" />
          已上传
        </span>
        <span v-else-if="item.status === 'error'" class="ax-upload__state ax-upload__state--error">
          <Icon name="warning" size="sm" aria-hidden="true" />
          {{ item.reason ?? "上传失败" }}
          <button type="button" class="ax-upload__retry" :disabled="props.disabled" @click="emit('retry', item)">重试</button>
        </span>
        <span v-else class="ax-upload__state">上传中…</span>
      </li>
    </ul>
  </div>
</template>
