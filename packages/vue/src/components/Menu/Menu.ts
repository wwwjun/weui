/**
 * Menu · 就地渲染的导航菜单（Vue 版，渲染函数实现：子菜单需要递归渲染）：
 * vertical 弹出子级、horizontal 顶栏下弹、inline 行内展开缩进；
 * 选中信号：vertical/inline 左侧 2px action 线 + surface-muted 底，horizontal 底部 2px action 线；
 * 弹出子级 ≤1 层，更深层级行内展开。
 */
import {
  computed,
  h,
  onBeforeUnmount,
  ref,
  Teleport,
  defineComponent,
  watch,
  type PropType,
  type VNode,
} from "vue";
import { useFloating } from "../_floating";
import { useRovingFocus } from "../_hooks";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";

/** 菜单项：带 children 时为子菜单（vertical/horizontal 弹出、inline 行内展开） */
export interface MenuItemType {
  key: string;
  label: string;
  /** 前置 16px 线描图标名 */
  icon?: string;
  danger?: boolean;
  disabled?: boolean;
  children?: MenuItemType[];
}

/** 分组：muted 分组标题，不加分隔线 */
export interface MenuGroup {
  type: "group";
  key: string;
  label: string;
  children: MenuItemType[];
}

/** 分隔线 */
export interface MenuDivider {
  type: "divider";
  key?: string;
}

export type MenuEntry = MenuItemType | MenuGroup | MenuDivider;
export type MenuMode = "vertical" | "horizontal" | "inline";

function isGroup(entry: MenuEntry): entry is MenuGroup {
  return (entry as MenuGroup).type === "group";
}

function isDivider(entry: MenuEntry): entry is MenuDivider {
  return (entry as MenuDivider).type === "divider";
}

/** 深度优先找首个可聚焦项 key（跳过 divider / group 自身 / disabled） */
function firstRovingKey(entries: MenuEntry[]): string | null {
  for (const entry of entries) {
    if (isDivider(entry)) continue;
    if (isGroup(entry)) {
      const key = firstRovingKey(entry.children);
      if (key) return key;
      continue;
    }
    if (!entry.disabled) return entry.key;
  }
  return null;
}

export const Menu = defineComponent({
  name: "Menu",
  props: {
    items: { type: Array as PropType<MenuEntry[]>, required: true },
    /** 模式：vertical 垂直导航（子级弹出）/ horizontal 顶部导航（子级下弹）/ inline 侧边导航（子级行内展开），默认 vertical */
    mode: { type: String as PropType<MenuMode>, default: "vertical" },
    /** 受控选中项（v-model:selectedKey） */
    selectedKey: { type: String, default: undefined },
    defaultSelectedKey: { type: String, default: undefined },
    /** 紧凑模式：项高 32（默认 40） */
    compact: { type: Boolean, default: false },
    className: { type: String, default: undefined },
  },
  emits: ["update:selectedKey", "select"],
  setup(props, { emit, attrs }) {
    const innerSelected = ref<string | undefined>(props.defaultSelectedKey);
    const selected = computed(() => props.selectedKey ?? innerSelected.value);

    function setSelected(key: string) {
      if (props.selectedKey === undefined) innerSelected.value = key;
      else emit("update:selectedKey", key);
    }

    const subOpenKey = ref<string | null>(null);
    const inlineOpenKeys = ref<string[]>([]);
    /** roving tabindex 当前停靠项 key：初始为首个非 disabled 项 */
    const rovingKey = ref<string | null>(firstRovingKey(props.items));
    const subTriggerRefs = new Map<string, HTMLElement>();
    const anchorRef = ref<HTMLElement | null>(null);
    const panelRef = ref<HTMLElement | null>(null);
    /** 本次子面板是否由点击打开：悬停已打开时点击不再切换关闭 */
    let openedByClick = false;
    let hoverTimer: number | null = null;

    watch(subOpenKey, (key) => {
      anchorRef.value = key ? subTriggerRefs.get(key) ?? null : null;
    });

    const subOpen = computed(() => subOpenKey.value !== null && props.mode !== "inline");

    const floating = useFloating({
      open: subOpen,
      anchor: anchorRef,
      panel: panelRef,
      onClose: () => {
        openedByClick = false;
        subOpenKey.value = null;
      },
      placement: computed(() => (props.mode === "horizontal" ? ("bottom-start" as const) : ("right" as const))),
      layer: "dropdown",
      initialFocus: "none",
    });

    const roving = useRovingFocus({
      itemSelector: ".ax-menu__item",
      orientation: props.mode === "horizontal" ? "horizontal" : "vertical",
      // roving tabindex 单停靠点：漫游落点回写 state，渲染时只有当前项 tabIndex=0
      onMove: (_index, item) => {
        rovingKey.value = (item as HTMLElement).dataset.menuKey ?? null;
      },
    });

    // 选中项的全部父级 key：父菜单展示激活样式
    const activeAncestors = computed(() => {
      const ancestors = new Set<string>();
      const walk = (entries: MenuEntry[], chain: string[]) => {
        for (const entry of entries) {
          if (isDivider(entry)) continue;
          if (isGroup(entry)) {
            walk(entry.children, chain);
            continue;
          }
          if (entry.children) {
            walk(entry.children, [...chain, entry.key]);
            continue;
          }
          if (entry.key === selected.value) chain.forEach((k) => ancestors.add(k));
        }
      };
      walk(props.items, []);
      return ancestors;
    });

    const clearHoverTimer = () => {
      if (hoverTimer !== null) {
        window.clearTimeout(hoverTimer);
        hoverTimer = null;
      }
    };

    const openSub = (key: string, byClick = false) => {
      clearHoverTimer();
      openedByClick = byClick;
      subOpenKey.value = key;
    };

    /** 移出后延迟收起：移入面板时 onMouseenter 会取消 */
    const scheduleSubClose = () => {
      clearHoverTimer();
      hoverTimer = window.setTimeout(() => {
        hoverTimer = null;
        openedByClick = false;
        subOpenKey.value = null;
      }, 150);
    };

    onBeforeUnmount(clearHoverTimer);

    function pick(item: MenuItemType) {
      if (item.disabled) return;
      setSelected(item.key);
      emit("select", item.key);
      // 选中叶子项后收起所有弹出子菜单
      subOpenKey.value = null;
    }

    function toggleInline(key: string) {
      inlineOpenKeys.value = inlineOpenKeys.value.includes(key)
        ? inlineOpenKeys.value.filter((k) => k !== key)
        : [...inlineOpenKeys.value, key];
    }

    /** 渲染项；inline 模式或 depth ≥ 2 时子级行内展开，其余弹出 */
    function renderItem(item: MenuItemType, depth: number): VNode {
      const itemCls = cx(
        "ax-menu__item",
        {
          "ax-menu__item--danger": item.danger,
          "ax-menu__item--disabled": item.disabled,
          "ax-menu__item--parent": Boolean(item.children),
        },
        selected.value === item.key && "ax-menu__item--selected",
        // 子级含选中项时父级也亮激活态
        activeAncestors.value.has(item.key) && "ax-menu__item--active",
      );
      const icon = item.icon ? h("span", { class: "ax-menu__icon" }, h(Icon, { name: item.icon as never, size: "sm" })) : null;
      const indentStyle = depth > 1 ? { paddingLeft: `calc(var(--space-md) + ${(depth - 1) * 20}px)` } : undefined;

      if (!item.children) {
        return h(
          "button",
          {
            key: item.key,
            type: "button",
            role: "menuitem",
            class: itemCls,
            style: indentStyle,
            disabled: item.disabled,
            "data-menu-key": item.key,
            tabindex: item.disabled ? -1 : rovingKey.value === item.key ? 0 : -1,
            onClick: () => pick(item),
          },
          [icon, h("span", { class: "ax-menu__label" }, item.label)],
        );
      }

      const inlineExpand = props.mode === "inline" || depth >= 2;
      const expanded = inlineExpand ? inlineOpenKeys.value.includes(item.key) : subOpenKey.value === item.key;

      const button = h(
        "button",
        {
          key: item.key,
          type: "button",
          role: "menuitem",
          "aria-haspopup": inlineExpand ? undefined : "menu",
          "aria-expanded": expanded,
          class: itemCls,
          style: indentStyle,
          disabled: item.disabled,
          "data-menu-key": item.key,
          tabindex: item.disabled ? -1 : rovingKey.value === item.key ? 0 : -1,
          ref: inlineExpand
            ? undefined
            : (node: unknown) => {
                if (node) subTriggerRefs.set(item.key, node as HTMLElement);
                else subTriggerRefs.delete(item.key);
              },
          onClick: () => {
            if (inlineExpand) {
              toggleInline(item.key);
              return;
            }
            // 点击可切换开合；但悬停已打开时不重复切换（保持打开）
            if (subOpenKey.value === item.key && openedByClick) {
              clearHoverTimer();
              openedByClick = false;
              subOpenKey.value = null;
            } else {
              openSub(item.key, true);
            }
          },
          onMouseenter: inlineExpand ? undefined : () => openSub(item.key),
          onMouseleave: inlineExpand ? undefined : scheduleSubClose,
        },
        [
          icon,
          h("span", { class: "ax-menu__label" }, item.label),
          h(Icon, {
            name: (inlineExpand ? (expanded ? "down" : "right") : props.mode === "horizontal" ? "down" : "right") as never,
            size: "sm",
            class: "ax-menu__arrow",
          }),
        ],
      );

      if (inlineExpand) {
        return h("span", { key: item.key, class: "ax-menu__branch" }, [
          button,
          expanded
            ? h("span", { class: "ax-menu__inline" }, item.children.map((child) => renderItem(child, depth + 1)))
            : null,
        ]);
      }

      return h("span", { key: item.key, class: "ax-menu__branch" }, [button]);
    }

    function renderEntry(entry: MenuEntry, depth: number, index: number): VNode {
      if (isDivider(entry)) {
        return h("span", { key: entry.key ?? `divider-${index}`, role: "separator", class: "ax-menu__divider" });
      }
      if (isGroup(entry)) {
        return h("span", { key: entry.key, class: "ax-menu__group" }, [
          h("span", { class: "ax-menu__group-title" }, entry.label),
          entry.children.map((child) => renderItem(child, depth)),
        ]);
      }
      return renderItem(entry, depth);
    }

    /** 当前弹出子面板对应的条目 */
    const openSubItem = computed(
      () => (subOpenKey.value ? (props.items.find((e) => !isDivider(e) && !isGroup(e) && e.key === subOpenKey.value) as MenuItemType | undefined) : undefined),
    );
    const openSubChildren = computed(() => openSubItem.value?.children ?? []);
    const openSubDepth = computed(() => 2);

    function onPanelKeyDown(event: Event) {
      floating.panelOnKeyDown(event);
    }

    return () => {
      const panel =
        subOpen.value && openSubItem.value
          ? h(
              Teleport,
              { to: "body" },
              h(
                "div",
                {
                  ref: panelRef,
                  role: "menu",
                  "data-floating-root": floating.rootId,
                  "data-placement": floating.placementAttr,
                  style: floating.panelStyle,
                  class: cx(
                    "ax-floating",
                    "ax-floating--dropdown",
                    { "ax-floating--hidden": !floating.visible },
                    "ax-menu__panel",
                    "ax-menu__panel--sub",
                  ),
                  onMouseenter: clearHoverTimer,
                  onMouseleave: scheduleSubClose,
                  onKeydown: onPanelKeyDown,
                },
                openSubChildren.value.map((child) => renderItem(child, openSubDepth.value)),
              ),
            )
          : null;

      return h(
        "div",
        {
          ...attrs,
          class: cx("ax-menu", `ax-menu--${props.mode}`, props.compact && "ax-menu--compact", props.className, attrs.class as string),
          role: "menu",
          "aria-orientation": props.mode === "horizontal" ? "horizontal" : "vertical",
          onKeydown: (event: Event) => roving.onKeyDown(event),
        },
        [props.items.map((entry, i) => renderEntry(entry, 1, i)), panel],
      );
    };
  },
});
