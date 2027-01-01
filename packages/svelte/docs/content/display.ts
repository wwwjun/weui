import type { DocEntry } from "../types";
import AvatarDemos from "../demos/avatar.svelte";
import BadgeDemos from "../demos/badge.svelte";
import CardDemos from "../demos/card.svelte";
import AlertDemos from "../demos/alert.svelte";
import EmptyDemos from "../demos/empty.svelte";
import KbdDemos from "../demos/kbd.svelte";
import ListDemos from "../demos/list.svelte";
import AccordionDemos from "../demos/accordion.svelte";
import StepsDemos from "../demos/steps.svelte";
import ProgressDemos from "../demos/progress.svelte";
import SkeletonDemos from "../demos/skeleton.svelte";
import StatisticDemos from "../demos/statistic.svelte";
import TimelineDemos from "../demos/timeline.svelte";
import DescriptionsDemos from "../demos/descriptions.svelte";
import ResultDemos from "../demos/result.svelte";

export const displayDocs: Record<string, DocEntry> = {
  avatar: {
    id: "avatar",
    title: "Avatar",
    subtitle: "头像",
    description: "三档尺寸、图片失败回退首字、状态圆点；AvatarGroup 折叠超出数量。",
    demos: AvatarDemos,
    api: [
      {
        section: "AvatarProps",
        rows: [
          { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "sm 24 / md 32 / lg 40" },
          { name: "src", type: "string", description: "头像图 URL；加载失败回退到首字" },
          { name: "alt", type: "string", description: "图片替代文本；无 src 时可读出文字" },
          { name: "status", type: '"success" | "warning" | "danger"', description: "右上角状态圆点（8px + 2px surface 外圈，aria-hidden）" },
        ],
      },
      {
        section: "AvatarGroupProps",
        rows: [
          { name: "max", type: "number", default: "4", description: "最多展示的头像数；超出折叠为 +N 等宽计数" },
          { name: "size", type: '"sm" | "md" | "lg"', description: "统一注入未指定 size 的子头像" },
        ],
      },
    ],
  },
  badge: {
    id: "badge",
    title: "Badge",
    subtitle: "徽标",
    description: "计数与圆点两种形态；带宿主时叠右上角并偏移 8，不遮挡宿主。",
    demos: BadgeDemos,
    api: [
      {
        section: "BadgeProps",
        rows: [
          { name: "count", type: "number", description: "计数：0 隐藏、1–99 直显、超出截断为 99+" },
          { name: "dot", type: "boolean", default: "false", description: "圆点：表示「有新内容」" },
          { name: "dotLabel", type: "string", default: '"有新内容"', description: "圆点的可访问名称（圆点必须有标签）" },
          { name: "overflow", type: "number", default: "99", description: "计数截断上限" },
          { name: "showZero", type: "boolean", default: "false", description: "计数为 0 时是否显示" },
          { name: "children", type: "Snippet", description: "宿主元素；不传则独立渲染" },
        ],
      },
    ],
  },
  card: {
    id: "card",
    title: "Card",
    subtitle: "卡片",
    description: "标题、16:9 封面、三档内边距与操作行；onClick 时整卡可点（role=button + 键盘）。",
    demos: CardDemos,
    api: [
      {
        section: "CardProps",
        rows: [
          { name: "title", type: "Snippet", description: "标题：宋体 18" },
          { name: "extra", type: "Snippet", description: "标题行右侧内容（链接 / 辅助文字），与标题两端对齐" },
          { name: "cover", type: "Snippet", description: "封面：顶部 16:9 通栏（img / 图形皆可）" },
          { name: "pad", type: '"sm" | "md" | "lg"', default: '"md"', description: "内边距档位：sm 20 / md 24 / lg 48" },
          { name: "actions", type: "Snippet[]", description: "操作行：1px 上边 + 12px 文字按钮，最多 3 个" },
          { name: "actionsLayout", type: '"start" | "between" | "equal"', default: '"start"', description: "操作行布局：左对齐 / 两端对齐 / 均分带 1px 竖线分隔" },
          { name: "onClick", type: "(event) => void", description: "整卡可点：hover 提示可交互，提供焦点样式与 button role + Enter/Space 触发" },
        ],
      },
    ],
  },
  alert: {
    id: "alert",
    title: "Alert",
    subtitle: "提示条",
    description: "四类状态：左 2px 状态竖线 + 20px 状态图标；urgent 用 role=alert 打断朗读。",
    demos: AlertDemos,
    api: [
      {
        section: "AlertProps",
        rows: [
          { name: "variant", type: '"info" | "success" | "warning" | "danger"', default: '"info"', description: "四类状态" },
          { name: "title", type: "Snippet", description: "标题：14 / 500" },
          { name: "urgent", type: "boolean", default: "false", description: "紧急提示用 role=alert（打断朗读）；一般提示用 role=status" },
          { name: "closable", type: "boolean", default: "false", description: "可关闭：点击后整条消失" },
          { name: "onclose", type: "() => void", description: "关闭回调（小写 onclose）" },
          { name: "closeLabel", type: "string", default: '"关闭提示"', description: "关闭按钮的可访问名称" },
        ],
      },
    ],
  },
  empty: {
    id: "empty",
    title: "Empty",
    subtitle: "空状态",
    description: "三个场景内置默认文案与 48px 线描图形：无数据（文档框）/ 无结果（放大镜）/ 无权限（挂锁）。",
    demos: EmptyDemos,
    api: [
      {
        section: "EmptyProps",
        rows: [
          { name: "scene", type: '"no-data" | "no-results" | "no-permission"', default: '"no-data"', description: "场景决定默认文案与图形" },
          { name: "title", type: "string | Snippet", description: "标题：宋体 18；缺省用场景默认文案" },
          { name: "description", type: "string | Snippet", description: "说明：14 text-muted；缺省用场景默认文案" },
          { name: "action", type: "Snippet", description: "一个主操作（如 Button）" },
        ],
      },
    ],
  },
  kbd: {
    id: "kbd",
    title: "Kbd",
    subtitle: "键帽",
    description: "1px 边、0 圆角、等宽 12px 键帽，用于快捷键说明。",
    demos: KbdDemos,
    api: [{ section: "KbdProps", rows: [{ name: "children", type: "Snippet", required: true, description: "键帽文字" }] }],
  },
  list: {
    id: "list",
    title: "List",
    subtitle: "列表",
    description: "items API 驱动：主信息超长省略、行内操作 ≤2 截断、danger 操作与链接。",
    demos: ListDemos,
    api: [
      {
        section: "ListProps",
        rows: [{ name: "items", type: "ListItemData[]", required: true, description: "列表数据" }],
      },
      {
        section: "ListItemData",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "title", type: "string | Snippet", required: true, description: "主信息：超长省略" },
          { name: "description", type: "string | Snippet", description: "次要信息" },
          { name: "extra", type: "string | Snippet", description: "行尾附加内容（如状态、徽标）" },
          { name: "actions", type: "ListAction[]", description: "行内操作：12px 下划线按钮，最多 2 个" },
        ],
      },
      {
        section: "ListAction",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "label", type: "string | Snippet", required: true, description: "操作文字" },
          { name: "danger", type: "boolean", description: "危险操作转 danger 色" },
          { name: "href", type: "string", description: "传 href 渲染为链接" },
          { name: "onClick", type: "(event: MouseEvent) => void", description: "点击回调" },
        ],
      },
    ],
  },
  accordion: {
    id: "accordion",
    title: "Accordion",
    subtitle: "手风琴",
    description: "单开语义：同一时刻至多展开一项；受控传 null 可编程全部收起。",
    demos: AccordionDemos,
    api: [
      {
        section: "AccordionProps",
        rows: [
          { name: "items", type: "AccordionItem[]", required: true, description: "手风琴项" },
          { name: "openKey", type: "string | null", description: "受控展开项 key；传 null 表示全部收起" },
          { name: "defaultOpenKey", type: "string | null", description: "默认展开项（非受控）" },
          { name: "onToggle", type: "(key: string | null) => void", description: "展开项变化回调；null 表示全部收起" },
        ],
      },
      {
        section: "AccordionItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "title", type: "string | Snippet", required: true, description: "标题" },
          { name: "content", type: "string | Snippet", required: true, description: "内容" },
          { name: "disabled", type: "boolean", description: "禁用项不可展开" },
        ],
      },
    ],
  },
  steps: {
    id: "steps",
    title: "Steps",
    subtitle: "步骤条",
    description: "current 推导各步状态（之前 finish / 当前 process / 之后 wait）；error 空心 danger；>4 步自动转纵向。",
    demos: StepsDemos,
    api: [
      {
        section: "StepsProps",
        rows: [
          { name: "items", type: "StepItem[]", required: true, description: "步骤数据" },
          { name: "current", type: "number", description: "当前步索引（从 0 起），用于推导未显式指定状态的项" },
          { name: "direction", type: '"horizontal" | "vertical"', description: "排列方向；缺省时超过 4 步自动转纵向" },
        ],
      },
      {
        section: "StepItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "title", type: "string | Snippet", required: true, description: "步骤名" },
          { name: "description", type: "string | Snippet", description: "补充说明" },
          { name: "status", type: '"wait" | "process" | "finish" | "error"', description: "显式指定状态；缺省按 current 推导" },
        ],
      },
    ],
  },
  progress: {
    id: "progress",
    title: "Progress",
    subtitle: "进度",
    description: "线形 2px 方角 / 环形 64px / 不确定态；stage 优先于百分比；reduced-motion 停动画。",
    demos: ProgressDemos,
    api: [
      {
        section: "ProgressProps",
        rows: [
          { name: "type", type: '"line" | "circle"', default: '"line"', description: "线形（默认）/ 环形" },
          { name: "percent", type: "number", description: "百分比 0–100" },
          { name: "indeterminate", type: "boolean", default: "false", description: "不确定进度（仅线形）：数值列显示「…」" },
          { name: "status", type: '"normal" | "success" | "danger"', default: '"normal"', description: "状态色" },
          { name: "showValue", type: "boolean", default: "true", description: "是否显示数值" },
          { name: "stage", type: "string", description: "阶段描述（如「第 2 步 / 共 5 步」），优先于百分比数字" },
          { name: "label", type: "string", description: "环形或数值的可访问名称" },
        ],
      },
    ],
  },
  skeleton: {
    id: "skeleton",
    title: "Skeleton",
    subtitle: "骨架屏",
    description: "文本块行数或「头像 + 两行」组合骨架；呼吸 1.2s，reduced-motion 下静止。",
    demos: SkeletonDemos,
    api: [
      {
        section: "SkeletonProps",
        rows: [
          { name: "lines", type: "number", default: "3", description: "文本块行数" },
          { name: "avatar", type: "boolean", default: "false", description: "组合骨架：40px 圆头像 + 标题 + 两行（忽略 lines）" },
          { name: "label", type: "string", description: "可访问名称" },
        ],
      },
    ],
  },
  statistic: {
    id: "statistic",
    title: "Statistic",
    subtitle: "数值",
    description: "28px 等宽数值；趋势强制带「上升 / 下降」文字，不只靠颜色。",
    demos: StatisticDemos,
    api: [
      {
        section: "StatisticProps",
        rows: [
          { name: "title", type: "string | number | Snippet", description: "标题" },
          { name: "value", type: "string | number | Snippet", description: "数值；传 number 时按 precision 格式化" },
          { name: "precision", type: "number", description: "小数位（value 为 number 时生效）" },
          { name: "suffix", type: "string | number | Snippet", description: "单位 / 后缀" },
          { name: "trend", type: '"up" | "down"', description: "趋势方向；趋势必须带「上升 / 下降」文字" },
          { name: "trendText", type: "string", description: "趋势文字，缺省按方向取「上升 / 下降」" },
        ],
      },
    ],
  },
  timeline: {
    id: "timeline",
    title: "Timeline",
    subtitle: "时间轴",
    description: "三态以实心 / 空心中点 / 空节点区分，不只靠颜色；时间戳 12px 等宽。",
    demos: TimelineDemos,
    api: [
      {
        section: "TimelineProps",
        rows: [{ name: "items", type: "TimelineItem[]", required: true, description: "时间轴数据" }],
      },
      {
        section: "TimelineItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "title", type: "string | Snippet", required: true, description: "节点标题" },
          { name: "description", type: "string | Snippet", description: "补充说明" },
          { name: "time", type: "string | Snippet", description: "时间戳：12px 等宽" },
          { name: "status", type: '"finish" | "process" | "wait"', description: "节点状态" },
        ],
      },
    ],
  },
  descriptions: {
    id: "descriptions",
    title: "Descriptions",
    subtitle: "描述列表",
    description: "语义化的 dl/dt/dd 键值网格：column 多列、horizontal/vertical 布局、item span 跨列、bordered 表格线与 sm 密度；窄屏强制单列。",
    demos: DescriptionsDemos,
    api: [
      {
        section: "DescriptionsProps",
        rows: [
          { name: "items", type: "DescriptionsItem[]", required: true, description: "键值对数据" },
          { name: "column", type: "number", default: "3", description: "每行列数；窄屏（<768px）强制单列" },
          { name: "layout", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "布局：键值同行 / 键上值下" },
          { name: "bordered", type: "boolean", default: "false", description: "带边框变体：1px 表格线 + 键列底色；bordered 下不显示冒号" },
          { name: "size", type: '"sm" | "md"', default: '"md"', description: "密度：sm 收窄 bordered 单元格内距（8×20 → 4×12）" },
          { name: "colon", type: "boolean", description: "键值间的全角冒号（非 bordered 生效）" },
          { name: "title", type: "string | Snippet", description: "标题" },
          { name: "extra", type: "string | Snippet", description: "标题行右侧内容" },
          { name: "labelStyle", type: "string（CSS）", description: "键的自定义样式（Svelte 版为样式字符串）" },
          { name: "contentStyle", type: "string（CSS）", description: "值的自定义样式（Svelte 版为样式字符串）" },
        ],
      },
      {
        section: "DescriptionsItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "label", type: "string | Snippet", required: true, description: "键" },
          { name: "value", type: "string | Snippet", required: true, description: "值" },
          { name: "span", type: "number", description: "跨列数：默认 1，截断到 column；当前行放不下则换行起排" },
        ],
      },
    ],
  },
  result: {
    id: "result",
    title: "Result",
    subtitle: "结果",
    description: "success / error / 404 / no-permission 四态图形与默认文案；主次操作可纵向堆叠并以 1px 线分隔。",
    demos: ResultDemos,
    api: [
      {
        section: "ResultProps",
        rows: [
          { name: "status", type: '"success" | "error" | "404" | "no-permission"', required: true, description: "结果状态；四态图形与默认标题" },
          { name: "title", type: "string | Snippet", description: "标题；缺省用状态默认文案" },
          { name: "description", type: "string | Snippet", description: "说明文字" },
          { name: "primaryAction", type: "Snippet", description: "主操作" },
          { name: "secondaryAction", type: "Snippet", description: "次操作；纵向排列时与主操作之间以 1px 线分隔" },
          { name: "stacked", type: "boolean", default: "false", description: "操作纵向堆叠（默认横向）" },
        ],
      },
    ],
  },
};
