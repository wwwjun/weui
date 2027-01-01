<script setup lang="ts">
/**
 * List · 行内边距 20 + 1px 分隔；主信息超长省略；
 * 行内操作 12px 下划线按钮 ≤ 2 个（超出截断），危险项 danger，间距 12。
 */
import { cx } from "../../utils";

export interface ListAction {
  key: string;
  label: string;
  onClick?: (event: MouseEvent) => void;
  /** 危险操作转 danger 色 */
  danger?: boolean;
  /** 传 href 渲染为链接 */
  href?: string;
}

export interface ListItemData {
  key: string;
  /** 主信息：超长省略 */
  title: string;
  description?: string;
  /** 行尾附加内容（如状态、徽标） */
  extra?: string;
  /** 行内操作：12px 下划线按钮，最多 2 个 */
  actions?: ListAction[];
}

export interface ListProps {
  items: ListItemData[];
}

const props = defineProps<ListProps>();
</script>

<template>
  <ul :class="cx('ax-list', $attrs.class as string)">
    <li v-for="item in props.items" :key="item.key" class="ax-list__item">
      <div class="ax-list__main">
        <div class="ax-list__title">{{ item.title }}</div>
        <div v-if="item.description !== undefined" class="ax-list__desc">{{ item.description }}</div>
      </div>
      <div v-if="item.extra !== undefined" class="ax-list__extra">{{ item.extra }}</div>
      <div v-if="item.actions && item.actions.length > 0" class="ax-list__actions">
        <template v-for="action in item.actions.slice(0, 2)" :key="action.key">
          <a v-if="action.href" :class="cx('ax-list__action', action.danger && 'ax-list__action--danger')" :href="action.href" @click="action.onClick?.($event)">
            {{ action.label }}
          </a>
          <button v-else type="button" :class="cx('ax-list__action', action.danger && 'ax-list__action--danger')" @click="action.onClick?.($event)">
            {{ action.label }}
          </button>
        </template>
      </div>
    </li>
  </ul>
</template>
