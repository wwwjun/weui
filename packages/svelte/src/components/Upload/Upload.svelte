<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface UploadFileItem {
    /** 唯一键 */
    key: string;
    name: string;
    status: "uploading" | "success" | "error";
    /** 失败原因（status=error 时展示） */
    reason?: string;
  }

  export interface UploadProps extends Record<string, unknown> {
    /** 提示文案（拖拽区内） */
    hint?: string | Snippet;
    /** 按钮文案，默认「选择文件」 */
    buttonText?: string;
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    /** 文件清单（受控）；不传时内部维护 */
    fileList?: UploadFileItem[];
    defaultFileList?: UploadFileItem[];
    onFileListChange?: (list: UploadFileItem[]) => void;
    /** 选择或拖入文件 */
    onPick?: (files: File[]) => void;
    /** 点击某失败项的「重试」 */
    onRetry?: (item: UploadFileItem) => void;
    id?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Upload：拖拽区 1px 虚线（唯一虚线强调例外）+ 2px 圆角；文件项 = 名称 + 状态；
   * 失败项带「重试」下划线操作；项间 1px 分隔。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let {
    hint,
    buttonText = "选择文件",
    accept,
    multiple = false,
    disabled = false,
    fileList: fileListProp,
    // svelte-ignore state_referenced_locally
    defaultFileList = [],
    onFileListChange,
    onPick,
    onRetry,
    id,
    class: className,
  }: UploadProps = $props();

  let inputEl = $state<HTMLInputElement | null>(null);
  let dragOver = $state(false);
  // svelte-ignore state_referenced_locally
  let innerList = $state<UploadFileItem[]>(defaultFileList);

  const list = $derived(fileListProp !== undefined ? fileListProp : innerList);

  function setList(next: UploadFileItem[]) {
    if (fileListProp === undefined) innerList = next;
    onFileListChange?.(next);
  }

  function pick(files: FileList | null) {
    if (!files || files.length === 0) return;
    const arr = Array.from(files);
    onPick?.(arr);
    const items: UploadFileItem[] = arr.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      status: "uploading",
    }));
    setList(multiple ? [...list, ...items] : items);
    // 选择后重置，确保同一文件可再次选择
    if (inputEl) inputEl.value = "";
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    dragOver = false;
    if (!disabled) pick(event.dataTransfer?.files ?? null);
  }
</script>

<div id={id} class={cx("ax-upload", className)}>
  <!-- 拖拽区：键盘用户经按钮触发文件选择 -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class={cx("ax-upload__drop", {
      "ax-upload__drop--drag": dragOver,
      "ax-upload__drop--disabled": disabled,
    })}
    ondragover={(event) => {
      event.preventDefault();
      if (!disabled) dragOver = true;
    }}
    ondragleave={() => (dragOver = false)}
    ondrop={handleDrop}
    data-testid="upload-drop"
  >
    <button
      type="button"
      class="ax-upload__button"
      {disabled}
      onclick={() => inputEl?.click()}
    >
      {buttonText}
    </button>
    {#if hint !== undefined}
      <span class="ax-upload__hint">
        {#if typeof hint === "string"}{hint}{:else}{@render hint()}{/if}
      </span>
    {/if}
    <input
      bind:this={inputEl}
      type="file"
      {accept}
      {multiple}
      {disabled}
      aria-label={typeof hint === "string" ? hint : "选择文件"}
      class="ax-upload__input ax-visually-hidden"
      onchange={(event) => pick(event.currentTarget.files)}
    />
  </div>
  {#if list.length > 0}
    <ul class="ax-upload__list">
      {#each list as item (item.key)}
        <li class="ax-upload__item">
          <Icon name="file" size="sm" />
          <span class="ax-upload__name" title={item.name}>
            {item.name}
          </span>
          {#if item.status === "success"}
            <span class="ax-upload__state ax-upload__state--success">
              <Icon name="check" size="sm" />
              已上传
            </span>
          {:else if item.status === "error"}
            <span class="ax-upload__state ax-upload__state--error">
              <Icon name="warning" size="sm" />
              {item.reason ?? "上传失败"}
              {#if onRetry}
                <button type="button" class="ax-upload__retry" disabled={disabled} onclick={() => onRetry(item)}>
                  重试
                </button>
              {/if}
            </span>
          {:else}
            <span class="ax-upload__state">上传中…</span>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>
