import type { DocEntry } from "../types";
import ImageDemos from "../demos/image.svelte";
import CarouselDemos from "../demos/carousel.svelte";
import TimePickerDemos from "../demos/time-picker.svelte";
import BackTopDemos from "../demos/back-top.svelte";
import FloatButtonDemos from "../demos/float-button.svelte";
import BannerDemos from "../demos/banner.svelte";

export const miscDocs: Record<string, DocEntry> = {
  image: {
    id: "image",
    title: "Image",
    subtitle: "图片",
    description: "固定比例容器防抖动：加载占位、失败同比例 1px 虚线框 + 整块可点重试；点击原图弹 Modal 预览。",
    demos: ImageDemos,
    api: [
      {
        section: "ImageProps",
        rows: [
          { name: "src", type: "string", required: true, description: "图片地址" },
          { name: "alt", type: "string", required: true, description: "必填替代文本" },
          { name: "ratio", type: "string", default: '"16 / 9"', description: "固定比例（CSS aspect-ratio 值）；固定比例容器防抖动" },
          { name: "preview", type: "boolean", default: "true", description: "点击原图弹出 Modal 预览" },
        ],
      },
    ],
  },
  carousel: {
    id: "carousel",
    title: "Carousel",
    subtitle: "轮播",
    description: "16:9 固定比例容器 + translateX 轨道：左右箭头与键盘 ←→；自动播放底线 5s、悬停暂停、提供暂停按钮；reduced-motion 强制关闭。",
    demos: CarouselDemos,
    api: [
      {
        section: "CarouselProps",
        rows: [
          { name: "slides", type: "Snippet[]", required: true, description: "幻灯片内容数组（顶层 snippet 声明后按序引用）" },
          { name: "interval", type: "number", default: "5000", description: "自动播放间隔（ms）；规范底线 5s，传入更小值会被抬到 5000" },
          { name: "autoplay", type: "boolean", default: "true", description: "是否自动播放；reduced-motion 环境下强制关闭" },
          { name: "showArrows", type: "boolean", default: "true", description: "是否显示左右箭头" },
          { name: "ariaLabel", type: "string", required: true, description: "无障碍名称" },
          { name: "onChange", type: "(index: number) => void", description: "切换回调" },
        ],
      },
    ],
  },
  "time-picker": {
    id: "time-picker",
    title: "TimePicker",
    subtitle: "时间选择",
    description: "手输 + Floating 时 / 分双列面板（列宽 64 / 高 320）：列内 ↑↓/Home/End 漫游，Enter 规范化提交手输。",
    demos: TimePickerDemos,
    api: [
      {
        section: "TimePickerProps",
        rows: [
          { name: "value / defaultValue", type: "string", description: "「HH:mm」格式" },
          { name: "onChange", type: "(time, prev) => void", description: "变化回调（双参数）" },
          { name: "minuteStep", type: "number", default: "1", description: "分钟间隔（1 / 5 / 15 等）" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "placeholder", type: "string", description: "占位文字" },
        ],
      },
    ],
  },
  "back-top": {
    id: "back-top",
    title: "BackTop",
    subtitle: "回到顶部",
    description: "滚动超过 visibilityHeight（默认 400px）时出现在右下固定 24；点击平滑回顶（尊重 reduced-motion）。传 target 可跟随任意滚动容器。",
    demos: BackTopDemos,
    api: [
      {
        section: "BackTopProps",
        rows: [
          { name: "visibilityHeight", type: "number", default: "400", description: "滚动超过该值（px）时出现" },
          { name: "target", type: "() => HTMLElement", description: "滚动容器 getter；缺省跟随视口（window），传入后定位改为容器内 absolute" },
          { name: "onClick", type: "() => void", description: "点击回调" },
        ],
      },
    ],
  },
  "float-button": {
    id: "float-button",
    title: "FloatButton",
    subtitle: "悬浮按钮",
    description: "48px action 底反色图标方按钮，固定右下（BackTop 上方 56）；FloatButtonGroup 纵向堆叠，同屏 ≤ 1 组。",
    demos: FloatButtonDemos,
    api: [
      {
        section: "FloatButtonProps",
        rows: [
          { name: "children", type: "Snippet", required: true, description: '按钮内容，通常为 <Icon name="..." />' },
          { name: "ariaLabel", type: "string", required: true, description: "无障碍名称必填：悬浮按钮没有可见文字" },
          { name: "onClick", type: "() => void", description: "点击回调" },
          { name: "disabled", type: "boolean", description: "禁用（五态同 Button）" },
          { name: "dot", type: "boolean", default: "false", description: "显示 8px danger 圆点徽标（有新内容）" },
        ],
      },
      {
        section: "FloatButtonGroupProps",
        rows: [{ name: "children", type: "Snippet", required: true, description: "FloatButton 列表；纵向堆叠固定角落，组内按钮转 static" }],
      },
    ],
  },
  banner: {
    id: "banner",
    title: "Banner",
    subtitle: "横幅",
    description: "页面顶部全宽通知条：16px 四态状态图标 + 文案 + 操作插槽；closable 关闭偏好可用 storageKey 持久化。",
    demos: BannerDemos,
    api: [
      {
        section: "BannerProps",
        rows: [
          { name: "variant", type: '"info" | "success" | "warning" | "danger"', default: '"info"', description: "四类状态" },
          { name: "children", type: "Snippet", required: true, description: "文案" },
          { name: "action", type: "Snippet", description: "操作插槽（链接或按钮）" },
          { name: "closable", type: "boolean", default: "false", description: "是否可关闭" },
          { name: "onClose", type: "() => void", description: "关闭回调" },
          { name: "storageKey", type: "string", description: "传入则关闭偏好持久化到 localStorage，刷新后不再出现" },
          { name: "urgent", type: "boolean", default: "false", description: "紧急横幅用 role=alert，默认 role=status" },
        ],
      },
    ],
  },
};
