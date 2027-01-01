<script setup lang="ts">
/**
 * Breadcrumb · 12px；当前页 aria-current="page" 不可点；
 * 超 4 级折叠中间层级为「…」展开按钮，点击展开全部。
 */
import { computed, ref } from "vue";
import { cx } from "../../utils";

export interface BreadcrumbItem {
  key?: string;
  title: string;
  /** 传 href 渲染为链接 */
  href?: string;
  onClick?: (event: MouseEvent) => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** 折叠阈值：超过该级数用「…」折叠中间层级，默认 4 */
  collapseAfter?: number;
  /** 「…」按钮的可访问名称 */
  expandLabel?: string;
}

const props = withDefaults(defineProps<BreadcrumbProps>(), { collapseAfter: 4, expandLabel: "展开被折叠的层级" });

const expanded = ref(false);
// 折叠需真正隐藏到中间层级（首项 + … + 末两项至少 4 级才有意义），否则全量展示
const collapsible = computed(
  () => props.items.length > props.collapseAfter && props.items.length >= 4 && !expanded.value,
);

const shown = computed(() =>
  collapsible.value ? [props.items[0], null, ...props.items.slice(Math.max(1, props.items.length - 2))] : props.items,
);
const last = computed(() => props.items[props.items.length - 1]);
</script>

<template>
  <nav aria-label="面包屑" :class="cx('ax-breadcrumb', $attrs.class as string)">
    <ol class="ax-breadcrumb__list">
      <li v-for="(item, index) in shown" :key="item === null ? 'collapsed' : item.key ?? index" class="ax-breadcrumb__item">
        <button
          v-if="item === null"
          type="button"
          class="ax-breadcrumb__link ax-breadcrumb__expand"
          :aria-expanded="false"
          :aria-label="props.expandLabel"
          @click="expanded = true"
        >
          …
        </button>
        <template v-else>
          <span v-if="item === last" class="ax-breadcrumb__current" aria-current="page">{{ item.title }}</span>
          <a v-else-if="item.href" class="ax-breadcrumb__link" :href="item.href" @click="item.onClick?.($event)">
            {{ item.title }}
          </a>
          <button v-else type="button" class="ax-breadcrumb__link" @click="item.onClick?.($event)">
            {{ item.title }}
          </button>
        </template>
      </li>
    </ol>
  </nav>
</template>
