import type { DocEntry } from "../types";
import DropdownDemos from "../demos/dropdown.svelte";
import TooltipDemos from "../demos/tooltip.svelte";
import PopoverDemos from "../demos/popover.svelte";
import PopconfirmDemos from "../demos/popconfirm.svelte";
import SelectDemos from "../demos/select.svelte";
import ModalDemos from "../demos/modal.svelte";
import DrawerDemos from "../demos/drawer.svelte";
import ToastDemos from "../demos/toast.svelte";
import NotificationDemos from "../demos/notification.svelte";

export const overlayDocs: Record<string, DocEntry> = {
  dropdown: {
    id: "dropdown",
    title: "Dropdown",
    subtitle: "下拉菜单",
    description: "点击触发器展开的锚点菜单：role=menu + 上下键漫游；危险项 1px 线隔离；elevation-lg 投影。",
    demos: DropdownDemos,
    api: [
      {
        section: "DropdownProps",
        rows: [
          { name: "items", type: "DropdownItem[]", required: true, description: "菜单项" },
          { name: "trigger", type: "Snippet<[open, toggle]>", required: true, description: "触发器：open 为当前开合态、toggle 切换（Svelte 版以 snippet 注入，替代 React 的 cloneElement）" },
          { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控打开状态" },
          { name: "onOpenChange", type: "(open: boolean) => void", description: "打开状态变化回调" },
          { name: "onSelect", type: "(key: string) => void", description: "选中某项（disabled 不触发）；选中后自动关闭" },
          { name: "placement", type: "Floating 支持的位置", default: '"bottom-start"', description: "首选位置；放不下自动翻转 / 贴边收齐" },
          { name: "arrow", type: "boolean", default: "false", description: "触发器右侧追加下箭头（点箭头同样开合，展开旋转 180°）" },
        ],
      },
      {
        section: "DropdownItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "label", type: "string | Snippet", required: true, description: "菜单项文字" },
          { name: "icon", type: "Snippet", description: "前置 16px 线描图标" },
          { name: "danger", type: "boolean", description: "危险操作（删除等）：danger 文字色 + 上方 1px 隔离线" },
          { name: "disabled", type: "boolean", description: "禁用项" },
        ],
      },
    ],
  },
  tooltip: {
    id: "tooltip",
    title: "Tooltip",
    subtitle: "提示",
    description: "墨色底 + 底部 4px 箭头的悬停提示；悬停 / 聚焦显示，关闭时不抢焦点。",
    demos: TooltipDemos,
    api: [
      {
        section: "TooltipProps",
        rows: [
          { name: "title", type: "string | Snippet", required: true, description: "提示文案" },
          { name: "children", type: "Snippet<TooltipTriggerArgs>", required: true, description: "触发器；args 提供四个事件回调与 aria-describedby（Svelte 版为包装 span + args 注入）" },
          { name: "placement", type: "Floating 支持的位置", default: '"top-center"', description: "首选位置（箭头在提示底部）" },
        ],
      },
    ],
  },
  popover: {
    id: "popover",
    title: "Popover",
    subtitle: "气泡卡片",
    description: "点击触发、可带标题的锚点面板；无 title 时建议传 ariaLabel。",
    demos: PopoverDemos,
    api: [
      {
        section: "PopoverProps",
        rows: [
          { name: "content", type: "string | Snippet", required: true, description: "面板内容" },
          { name: "title", type: "string | Snippet", description: "面板标题，可选；有 title 时 aria-labelledby 关联，无 title 时用 ariaLabel" },
          { name: "trigger", type: "Snippet<PopoverTriggerArgs>", required: true, description: "触发器：args 含 open / toggle / haspopup / controls" },
          { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控打开状态" },
          { name: "onOpenChange", type: "(open: boolean) => void", description: "打开状态变化回调" },
          { name: "placement", type: "Floating 支持的位置", default: '"bottom-start"', description: "首选位置" },
          { name: "ariaLabel", type: "string", description: "面板的可访问名称（无 title 时建议提供）" },
        ],
      },
    ],
  },
  popconfirm: {
    id: "popconfirm",
    title: "Popconfirm",
    subtitle: "气泡确认",
    description: "轻量二次确认：默认焦点在取消；danger 变体确认按钮转危险形态。",
    demos: PopconfirmDemos,
    api: [
      {
        section: "PopconfirmProps",
        rows: [
          { name: "title", type: "string | Snippet", required: true, description: "标题：确认问句" },
          { name: "description", type: "string | Snippet", description: "补充说明，可选" },
          { name: "trigger", type: "Snippet<[open, toggle]>", required: true, description: "触发器：点击打开确认面板" },
          { name: "okText / cancelText", type: "string", description: "确认 / 取消按钮文字" },
          { name: "danger", type: "boolean", default: "false", description: "危险确认：确认按钮转 danger 形态" },
          { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控打开状态" },
          { name: "onOpenChange", type: "(open: boolean) => void", description: "打开状态变化回调" },
          { name: "onConfirm / onCancel", type: "() => void", description: "确认 / 取消回调" },
          { name: "placement", type: "Floating 支持的位置", description: "首选位置" },
        ],
      },
    ],
  },
  select: {
    id: "select",
    title: "Select",
    subtitle: "选择器",
    description: "下划线触发器 + 箭头 180° 旋转；单 / 多选；多选回显弱化标签可移除，>3 折叠 +N；matchWidth。",
    demos: SelectDemos,
    api: [
      {
        section: "SelectProps",
        rows: [
          { name: "options", type: "SelectOption[]", required: true, description: "选项数据" },
          { name: "value / defaultValue", type: "string[]", description: "选中值；内部统一为数组（单选时长度 ≤ 1）" },
          { name: "onChange", type: "(value: string[]) => void", description: "选中值变化回调" },
          { name: "multiple", type: "boolean", default: "false", description: "多选：面板保持打开，回显弱化标签可移除，>3 折叠 +N" },
          { name: "placeholder", type: "string", description: "占位文字" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "label", type: "string", description: "标签在上" },
        ],
      },
      {
        section: "SelectOption",
        rows: [
          { name: "value", type: "string", required: true, description: "选项值" },
          { name: "label", type: "string | Snippet", required: true, description: "选项文字" },
          { name: "disabled", type: "boolean", description: "禁用选项" },
        ],
      },
    ],
  },
  modal: {
    id: "modal",
    title: "Modal",
    subtitle: "对话框",
    description: "480 宽模态层：遮罩 scrim、滚动锁、焦点锁与 Esc；确认形态带 24px 圆形「？」徽章。",
    demos: ModalDemos,
    api: [
      {
        section: "ModalProps",
        rows: [
          { name: "open", type: "boolean", required: true, description: "受控显示；Svelte 版用 bind:open 双向绑定" },
          { name: "title", type: "string | Snippet", description: "标题" },
          { name: "confirm", type: "boolean", default: "false", description: "确认形态：标题前置 24px 圆形「？」徽章，底部固定确认/取消两按钮" },
          { name: "danger", type: "boolean", default: "false", description: "危险确认：徽章与确认按钮转 danger" },
          { name: "okText / cancelText", type: "string", description: "确认 / 取消按钮文字" },
          { name: "onOk", type: "() => void", description: "确认回调" },
          { name: "onCancel", type: "() => void", description: "取消回调（Esc / 遮罩点击也走取消）" },
          { name: "footer", type: "Snippet", description: "底部操作插槽（非确认形态）" },
          { name: "width", type: "number | string", default: "480", description: "面板宽度，≤ 480" },
          { name: "closeOnScrim", type: "boolean", default: "true", description: "点击遮罩关闭" },
          { name: "container", type: "() => HTMLElement | null", description: "容器内渲染：遮罩与面板只覆盖该容器（absolute），不锁 body 滚动；缺省 fixed 全屏" },
        ],
      },
    ],
  },
  drawer: {
    id: "drawer",
    title: "Drawer",
    subtitle: "抽屉",
    description: "400 宽侧滑面板：left / right 双向；非贴边侧 2px 圆角；关闭按钮 / Esc / 遮罩三路径。",
    demos: DrawerDemos,
    api: [
      {
        section: "DrawerProps",
        rows: [
          { name: "open", type: "boolean", required: true, description: "受控显示；Svelte 版用 bind:open 双向绑定" },
          { name: "title", type: "string | Snippet", description: "标题" },
          { name: "children", type: "Snippet", description: "内容" },
          { name: "onClose", type: "() => void", required: true, description: "关闭回调（关闭按钮 / Esc / 遮罩三路径）" },
          { name: "footer", type: "Snippet", description: "底部操作插槽" },
          { name: "placement", type: '"left" | "right"', default: '"right"', description: "侧滑方向" },
          { name: "closeOnScrim", type: "boolean", default: "true", description: "点击遮罩关闭" },
          { name: "container", type: "() => HTMLElement | null", description: "容器内渲染：遮罩与抽屉只覆盖该容器（absolute），不锁 body 滚动；缺省 fixed 全屏" },
        ],
      },
    ],
  },
  toast: {
    id: "toast",
    title: "Toast",
    subtitle: "轻提示",
    description:
      "轻反馈浮层：type 状态图标（success/danger/warning/info）、位置（顶部 / 底部 / 屏幕正中）与偏移、duration=0 常驻不消失、closable 关闭按钮；elevation-lg 投影、role=status 播报。",
    demos: ToastDemos,
    api: [
      {
        section: "ToastProps",
        rows: [
          { name: "content", type: "string | Snippet", required: true, description: "提示内容" },
          { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控显示" },
          { name: "onOpenChange", type: "(open: boolean) => void", description: "显示状态变化回调" },
          { name: "duration", type: "number", default: "4000", description: "自动消失毫秒数；0 表示不自动消失（配合 closable 手动关闭）" },
          { name: "position", type: '"bottom" | "top" | "center"', default: '"bottom"', description: "出现位置：底部居中 / 顶部居中 / 屏幕正中" },
          { name: "offset", type: "number | string", description: "距对应屏幕边缘的偏移（数字按 px；center 时忽略），默认主题 space-lg" },
          { name: "type", type: '"success" | "danger" | "warning" | "info"', description: "状态类型：显示前置彩色图标" },
          { name: "container", type: "() => HTMLElement | null", description: "容器内渲染：定位由 fixed 改为 absolute（容器需 position:relative）；缺省 fixed 视口" },
          { name: "closable", type: "boolean", default: "false", description: "显示右侧关闭按钮（aria-label=关闭）" },
        ],
      },
    ],
  },
  notification: {
    id: "notification",
    title: "Notification",
    subtitle: "通知",
    description: "右上角共享堆叠容器（#ax-notification-stack）：360 宽、状态圆点并入标题行，8s 或手动关闭。",
    demos: NotificationDemos,
    api: [
      {
        section: "NotificationProps",
        rows: [
          { name: "title", type: "string | Snippet", required: true, description: "标题（状态圆点并入标题行）" },
          { name: "content", type: "string | Snippet", description: "内容" },
          { name: "type", type: '"success" | "danger"', default: '"success"', description: "状态圆点颜色" },
          { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控显示" },
          { name: "onOpenChange", type: "(open: boolean) => void", description: "显示状态变化回调" },
          { name: "duration", type: "number", default: "8000", description: "自动关闭毫秒数" },
          { name: "onClose", type: "() => void", description: "关闭回调" },
          { name: "container", type: "() => HTMLElement | null", description: "容器内渲染：堆叠容器建在该元素内（absolute）；缺省 fixed 视口右上" },
        ],
      },
    ],
  },
};
