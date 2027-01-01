<script setup lang="ts">
/**
 * Pagination · 文字页码 + 1px 下划线标当前；
 * 组成：总数 → 竖线 → 页码组 → 竖线 → 每页条数 → 竖线 → 跳转；> 7 页折叠。
 * 每页条数为 Dropdown 下拉（当前项勾选）；跳转输入为下划线风格；各控件高度与页码文字对齐。
 * 省略号可点击（步长默认 5），hover 显示快速翻页方向；hideOnSinglePage 单页隐藏。
 * v-model:current 当前页、v-model:pageSize 每页条数。
 */
import { computed, ref } from "vue";
import Dropdown from "../Dropdown/Dropdown.vue";
import { cx } from "../../utils";
import { buildPages, clampPage, ellipsisInfo, pageCount } from "@weui-skill/core";

export interface PaginationProps {
  total: number;
  /** 非受控初始当前页（从 1 起），默认 1 */
  defaultCurrent?: number;
  /** 非受控初始每页条数，默认 10 */
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  /** 页码折叠阈值，默认 7 */
  foldAfter?: number;
  /** 是否显示跳转输入，默认显示 */
  showJump?: boolean;
  /** 跳转输入的可访问名称 */
  jumpLabel?: string;
  /** 只有一页时隐藏整个分页，默认 false */
  hideOnSinglePage?: boolean;
  /** 省略号点击步长（向前 / 向后翻），0 表示不可点，默认 5 */
  ellipsisStep?: number;
}

const props = withDefaults(defineProps<PaginationProps>(), {
  defaultCurrent: 1,
  defaultPageSize: 10,
  pageSizeOptions: () => [10, 20, 50],
  foldAfter: 7,
  showJump: true,
  jumpLabel: "跳转到指定页",
  hideOnSinglePage: false,
  ellipsisStep: 5,
});

const emit = defineEmits<{ change: [page: number, pageSize: number] }>();

const currentModel = defineModel<number>("current");
const pageSizeModel = defineModel<number>("pageSize");

const innerPage = ref(props.defaultCurrent);
const innerSize = ref(props.defaultPageSize);
const jumpDraft = ref("");

const size = computed(() => pageSizeModel.value ?? innerSize.value);
const count = computed(() => pageCount(props.total, size.value));
const page = computed(() => clampPage(currentModel.value ?? innerPage.value, count.value));

function go(next: number, nextSize = size.value) {
  const clamped = clampPage(next, pageCount(props.total, nextSize));
  if (currentModel.value === undefined) innerPage.value = clamped;
  else currentModel.value = clamped;
  emit("change", clamped, nextSize);
}

function changeSize(nextSize: number) {
  if (pageSizeModel.value === undefined) innerSize.value = nextSize;
  else pageSizeModel.value = nextSize;
  // 条数变化后当前页可能越界，回到第 1 页
  if (currentModel.value === undefined) innerPage.value = 1;
  else currentModel.value = 1;
  emit("change", 1, nextSize);
}

function handleJump(event: KeyboardEvent) {
  if (event.key !== "Enter") return;
  const value = Number.parseInt(jumpDraft.value, 10);
  if (Number.isFinite(value)) go(value);
  jumpDraft.value = "";
}

const hidden = computed(() => props.hideOnSinglePage && count.value <= 1);

interface EllipsisView {
  side: "left" | "right";
  jumpTarget: number | null;
  title: string | null;
  ariaLabel: string | null;
}

function ellipsisAt(index: number): EllipsisView {
  const info = ellipsisInfo(tokensFor.value, index, page.value, count.value, props.ellipsisStep);
  return {
    side: info.side,
    jumpTarget: info.canJump ? info.target : null,
    title: info.title,
    ariaLabel: info.ariaLabel,
  };
}

const tokensFor = computed(() => buildPages(page.value, count.value, props.foldAfter));

const sizeOptions = computed(() =>
  props.pageSizeOptions.map((option) => ({
    key: String(option),
    label: `${option} 条/页`,
    disabled: false,
    danger: false,
  })),
);
</script>

<template>
  <nav v-if="!hidden" aria-label="分页" :class="cx('ax-pagination', $attrs.class as string)">
    <span class="ax-pagination__total">共 {{ props.total }} 条</span>
    <span class="ax-pagination__sep" aria-hidden="true" />

    <button
      type="button"
      class="ax-pagination__nav"
      aria-label="上一页"
      :disabled="page <= 1"
      @click="go(page - 1)"
    >
      上一页
    </button>

    <template v-for="(token, index) in tokensFor" :key="token === 'ellipsis' ? `e${index}` : token">
      <span v-if="token === 'ellipsis'" :aria-hidden="ellipsisAt(index).jumpTarget === null ? 'true' : undefined">
        <button
          v-if="ellipsisAt(index).jumpTarget !== null"
          type="button"
          :class="cx('ax-pagination__ellipsis', 'ax-pagination__ellipsis--jump')"
          :data-side="ellipsisAt(index).side"
          :title="ellipsisAt(index).title!"
          :aria-label="ellipsisAt(index).ariaLabel!"
          @click="go(ellipsisAt(index).jumpTarget!)"
        >
          <span class="ax-pagination__ellipsis-dots" aria-hidden="true">…</span>
          <span class="ax-pagination__ellipsis-arrow" aria-hidden="true">{{ ellipsisAt(index).side === "left" ? "«" : "»" }}</span>
        </button>
        <span v-else class="ax-pagination__ellipsis">…</span>
      </span>
      <button
        v-else
        type="button"
        :class="cx('ax-pagination__page', token === page && 'is-current')"
        :aria-current="token === page ? 'page' : undefined"
        @click="go(token)"
      >
        {{ token }}
      </button>
    </template>

    <button
      type="button"
      class="ax-pagination__nav"
      aria-label="下一页"
      :disabled="page >= count"
      @click="go(page + 1)"
    >
      下一页
    </button>

    <span class="ax-pagination__sep" aria-hidden="true" />
    <Dropdown :items="sizeOptions" arrow @select="(key) => changeSize(Number(key))">
      <template #trigger="{ open, toggle }">
        <button type="button" class="ax-pagination__size" :aria-label="'每页条数'" :aria-expanded="open" @click="toggle">
          {{ `${size} 条/页` }}
        </button>
      </template>
    </Dropdown>

    <template v-if="props.showJump">
      <span class="ax-pagination__sep" aria-hidden="true" />
      <label class="ax-pagination__jump-label">
        <span>跳至</span>
        <input
          v-model="jumpDraft"
          type="number"
          class="ax-pagination__jump"
          :aria-label="props.jumpLabel"
          min="1"
          :max="count"
          :placeholder="`${page}`"
          @keydown="handleJump"
        />
        <span>页</span>
      </label>
    </template>
  </nav>
</template>
