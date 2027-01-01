<script setup lang="ts">
/**
 * Anchor：侧边目录 + 滚动联动高亮。当前项 action 文字 + 1px 左边线；层级 ≤ 2。
 * 点击平滑滚动到目标区块，尊重 prefers-reduced-motion。
 */
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { cx } from "../../utils";

export interface AnchorItem {
  /** 唯一标识，同时作为联动高亮的回调值 */
  key: string;
  title: string;
  /** 目标区块的选择器或「#id」；传入 id 的元素需存在于文档中 */
  href: string;
  /** 二级条目（层级 ≤ 2） */
  children?: AnchorItem[];
}

export interface AnchorProps {
  items: AnchorItem[];
  /** 无障碍名称 */
  ariaLabel?: string;
  className?: string;
}

const props = withDefaults(defineProps<AnchorProps>(), {
  ariaLabel: "页面目录",
  className: undefined,
});

const emit = defineEmits<{ change: [key: string] }>();

/** 认为滚动位置已进入某个区块的偏移量（JS 逻辑值，不属于样式 token） */
const SPY_OFFSET = 88;

function flatten(items: AnchorItem[]): AnchorItem[] {
  return items.flatMap((item) => [item, ...(item.children ? flatten(item.children) : [])]);
}

function targetOf(item: AnchorItem): HTMLElement | null {
  const selector = item.href.startsWith("#") ? item.href.slice(1) : item.href;
  if (!selector) return null;
  return document.getElementById(selector);
}

const current = ref("");

function setCurrent(next: string) {
  if (next === current.value) return;
  current.value = next;
  emit("change", next);
}

// 滚动联动：取视口顶部偏移以上最后一个区块；一个都没进入时取第一个
let onScroll: (() => void) | null = null;

function bindSpy() {
  const flat = flatten(props.items);
  if (!flat.length) return;
  onScroll = () => {
    let next = flat[0].key;
    for (const item of flat) {
      const el = targetOf(item);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= SPY_OFFSET) next = item.key;
      else break;
    }
    setCurrent(next);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function unbindSpy() {
  if (onScroll) window.removeEventListener("scroll", onScroll);
  onScroll = null;
}

onMounted(bindSpy);
onBeforeUnmount(unbindSpy);
// items 变化时重建监听并重算初始高亮
watch(
  () => props.items,
  () => {
    unbindSpy();
    const flat = flatten(props.items);
    current.value = flat[0]?.key ?? "";
    bindSpy();
  },
);

function goTo(item: AnchorItem, event: Event) {
  const el = targetOf(item);
  if (!el) return;
  event.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  setCurrent(item.key);
}

</script>

<template>
  <nav :aria-label="props.ariaLabel" :class="cx('ax-anchor', props.className)">
    <ol class="ax-anchor__list">
      <li v-for="item in props.items" :key="item.key" class="ax-anchor__item">
        <a
          :href="item.href"
          :aria-current="current === item.key || undefined"
          :class="
            cx(
              'ax-anchor__link',
              'ax-anchor__link--l1',
              { 'ax-anchor__link--current': current === item.key },
            )
          "
          @click="goTo(item, $event)"
        >
          {{ item.title }}
        </a>
        <ol v-if="item.children?.length" class="ax-anchor__list ax-anchor__list--sub">
          <li v-for="child in item.children" :key="child.key" class="ax-anchor__item">
            <a
              :href="child.href"
              :aria-current="current === child.key || undefined"
              :class="
                cx(
                  'ax-anchor__link',
                  'ax-anchor__link--l2',
                  { 'ax-anchor__link--current': current === child.key },
                )
              "
              @click="goTo(child, $event)"
            >
              {{ child.title }}
            </a>
          </li>
        </ol>
      </li>
    </ol>
  </nav>
</template>
