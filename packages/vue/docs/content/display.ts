import { h, type VNode } from "vue";
import {
  Avatar, AvatarGroup, Badge, Card, Alert, Empty, List, Accordion,
  Steps, Progress, Skeleton, Statistic, Timeline, Descriptions, Result,
  Button, Tag, Paragraph, Kbd, Text,
} from "../../src/index";
import type { DocEntry } from "../types";

const mountainCover = (): VNode =>
  h("svg", { viewBox: "0 0 320 180", style: { display: "block", width: "100%", height: "100%" }, "aria-hidden": "true" }, [
    h("rect", { width: "320", height: "180", fill: "var(--color-surface-muted)" }),
    h("path", { d: "M0 132 L64 76 L112 118 L168 52 L236 112 L320 84 L320 180 L0 180 Z", fill: "var(--color-border-strong)", opacity: "0.4" }),
    h("path", { d: "M36 180 L104 108 L168 158 L224 96 L320 146 L320 180 Z", fill: "var(--color-border-strong)", opacity: "0.75" }),
  ]);

/* ---------- Avatar ---------- */
const avatar: DocEntry = {
  id: "avatar",
  title: "Avatar",
  subtitle: "头像",
  description: "三档尺寸、图片失败回退首字、状态圆点；AvatarGroup 折叠超出数量。",
  demos: [
    {
      title: "基本用法",
      code: `<Avatar>苏</Avatar>\n<Avatar src="/missing.png" alt="佚名">佚</Avatar>\n<Avatar size="lg" status="success">东</Avatar>\n<AvatarGroup :max="3">\n  <Avatar>米芾</Avatar>\n  <Avatar>赵佶</Avatar>\n  <Avatar>黄庭坚</Avatar>\n  <Avatar>蔡襄</Avatar>\n</AvatarGroup>`,
      render: () =>
        h("span", { style: { display: "inline-flex", alignItems: "center", gap: "var(--space-md)", flexWrap: "wrap" } }, [
          h(Avatar, () => "苏"),
          h(Avatar, { src: "/missing.png", alt: "佚名" }, () => "佚"),
          h(Avatar, { size: "lg", status: "success" }, () => "东"),
          h(AvatarGroup, { max: 3 }, () => [
            h(Avatar, () => "米芾"),
            h(Avatar, () => "赵佶"),
            h(Avatar, () => "黄庭坚"),
            h(Avatar, () => "蔡襄"),
          ]),
        ]),
    },
  ],
  api: [
    {
      section: "AvatarProps",
      rows: [
        { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "sm 24 / md 32 / lg 40" },
        { name: "src", type: "string", description: "头像图 URL；加载失败回退到首字" },
        { name: "alt", type: "string", description: "图片替代文本；无 src 时可读出文字" },
        { name: "status", type: '"success" | "warning" | "danger"', description: "右上角状态圆点（8px + 2px surface 外圈，aria-hidden）" },
        { name: "default", type: "slot", description: "首字 / 自定义内容" },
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
};

/* ---------- Badge ---------- */
const badge: DocEntry = {
  id: "badge",
  title: "Badge",
  subtitle: "徽标",
  description: "计数与圆点两种形态；带宿主时叠右上角并偏移 8，不遮挡宿主。",
  demos: [
    {
      title: "计数与圆点",
      description: "宿主放默认插槽；count 为 0 隐藏、超出截断为 99+。",
      code: `<Badge :count="5" :overflow="99">\n  <Button size="sm">消息</Button>\n</Badge>\n<Badge dot dot-label="有新内容">\n  <Button size="sm">更新</Button>\n</Badge>\n<Badge :count="128">\n  <Button size="sm">待办</Button>\n</Badge>`,
      render: () =>
        h("span", { style: { display: "inline-flex", gap: "var(--space-lg)", alignItems: "flex-start" } }, [
          h(Badge, { count: 5, overflow: 99 }, () => h(Button, { size: "sm" }, () => "消息")),
          h(Badge, { dot: true, dotLabel: "有新内容" }, () => h(Button, { size: "sm" }, () => "更新")),
          h(Badge, { count: 128 }, () => h(Button, { size: "sm" }, () => "待办")),
        ]),
    },
  ],
  api: [
    {
      section: "BadgeProps",
      rows: [
        { name: "count", type: "number", description: "计数：0 隐藏、1–99 直显、超出截断为 99+" },
        { name: "dot", type: "boolean", default: "false", description: "圆点：表示「有新内容」" },
        { name: "dotLabel", type: "string", default: '"有新内容"', description: "圆点的可访问名称（圆点必须有标签）" },
        { name: "overflow", type: "number", default: "99", description: "计数截断上限" },
        { name: "showZero", type: "boolean", default: "false", description: "计数为 0 时是否显示" },
        { name: "default", type: "slot", description: "宿主元素；不传则独立渲染" },
      ],
    },
  ],
};

/* ---------- Card ---------- */
const card: DocEntry = {
  id: "card",
  title: "Card",
  subtitle: "卡片",
  description: "标题、16:9 封面、三档内边距与操作行；onClick 时整卡可点（role=button + 键盘）。",
  demos: [
    {
      title: "基本用法",
      description: "title / extra / cover / actions 都是具名插槽；actions 最多 3 个。",
      code: `<Card>\n  <template #title>雪景寒林</template>\n  <template #actions>\n    <Button size="sm" variant="ghost">收藏</Button>\n    <Button size="sm">查看</Button>\n  </template>\n  <Paragraph size="sm">传范宽作，绢本，设色。</Paragraph>\n</Card>`,
      render: () =>
        h("div", { style: { width: "320px" } }, [
          h(
            Card,
            {},
            {
              title: () => "雪景寒林",
              actions: () => [h(Button, { size: "sm", variant: "ghost" }, () => "收藏"), h(Button, { size: "sm" }, () => "查看")],
              default: () => h(Paragraph, { size: "sm" }, () => "传范宽作，绢本，设色。"),
            },
          ),
        ]),
    },
    {
      title: "带封面",
      description: "cover 插槽接受任意内容（img / 图形皆可），顶部 16:9 通栏展示。",
      code: `<Card>\n  <template #title>溪山行旅</template>\n  <template #cover>\n    <img src="cover.png" alt="溪山行旅" />\n  </template>\n  <template #actions>\n    <Button size="sm" variant="ghost">收藏</Button>\n    <Button size="sm">查看</Button>\n  </template>\n  <Paragraph size="sm">传范宽作，绢本，墨笔。</Paragraph>\n</Card>`,
      render: () =>
        h("div", { style: { width: "320px" } }, [
          h(
            Card,
            {},
            {
              title: () => "溪山行旅",
              cover: mountainCover,
              actions: () => [h(Button, { size: "sm", variant: "ghost" }, () => "收藏"), h(Button, { size: "sm" }, () => "查看")],
              default: () => h(Paragraph, { size: "sm" }, () => "传范宽作，绢本，墨笔。"),
            },
          ),
        ]),
    },
    {
      title: "标题行 extra 与操作行布局",
      description: "extra 放标题行右侧；actionsLayout 支持 start（左对齐）/ between（两端）/ equal（均分带竖线分隔）。",
      code: `<Card actions-layout="equal">\n  <template #title>溪山行旅</template>\n  <template #extra><Text size="xs" type="muted">北宋</Text></template>\n  …\n</Card>\n<Card actions-layout="between">\n  <template #title>雪景寒林</template>\n  …\n</Card>`,
      render: () =>
        h(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "var(--space-md)", width: "100%", maxWidth: "640px" } },
          [
            h(
              Card,
              { actionsLayout: "equal" },
              {
                title: () => "溪山行旅",
                extra: () => h(Text, { size: "xs", type: "muted" }, () => "北宋"),
                actions: () => [
                  h(Button, { size: "sm", variant: "ghost" }, () => "收藏"),
                  h(Button, { size: "sm", variant: "ghost" }, () => "分享"),
                  h(Button, { size: "sm" }, () => "查看"),
                ],
                default: () => h(Paragraph, { size: "sm" }, () => "传范宽作，绢本，墨笔。"),
              },
            ),
            h(
              Card,
              { actionsLayout: "between" },
              {
                title: () => "雪景寒林",
                extra: () => h(Text, { size: "xs", type: "muted" }, () => "馆藏"),
                actions: () => [h(Button, { size: "sm", variant: "ghost" }, () => "收藏"), h(Button, { size: "sm" }, () => "查看")],
                default: () => h(Paragraph, { size: "sm" }, () => "传范宽作，绢本，设色。"),
              },
            ),
          ],
        ),
      block: true,
    },
  ],
  api: [
    {
      section: "CardProps",
      rows: [
        { name: "#title", type: "slot", description: "标题：宋体 18" },
        { name: "#extra", type: "slot", description: "标题行右侧内容（链接 / 辅助文字），与标题两端对齐" },
        { name: "#cover", type: "slot", description: "封面：顶部 16:9 通栏（img / 图形皆可）" },
        { name: "pad", type: '"sm" | "md" | "lg"', default: '"md"', description: "内边距档位：sm 20 / md 24 / lg 48" },
        { name: "#actions", type: "slot", description: "操作行：1px 上边 + 12px 文字按钮，最多 3 个" },
        { name: "actionsLayout", type: '"start" | "between" | "equal"', default: '"start"', description: "操作行布局：左对齐 / 两端对齐 / 均分带 1px 竖线分隔" },
        { name: "@click", type: "(event) => void", description: "整卡可点：hover 提示可交互，提供焦点样式与 button role + Enter/Space 触发" },
        { name: "default", type: "slot", description: "正文内容" },
      ],
    },
  ],
};

/* ---------- Alert ---------- */
const alert: DocEntry = {
  id: "alert",
  title: "Alert",
  subtitle: "提示条",
  description: "四类状态：左 2px 状态竖线 + 20px 状态图标；urgent 用 role=alert 打断朗读。",
  demos: [
    {
      title: "四类状态",
      description: "title 是具名插槽，正文走默认插槽；closable 关闭后整条消失。",
      code: `<Alert variant="info">\n  <template #title>提示</template>\n  字画修复前需先除尘。\n</Alert>\n<Alert variant="danger" closable>\n  <template #title>湿度超标</template>\n  请立即开启除湿。\n</Alert>`,
      render: () =>
        h("div", { style: { width: "100%", display: "grid", gap: "var(--space-sm)" } }, [
          h(Alert, { variant: "info" }, { title: () => "提示", default: () => "字画修复前需先除尘。" }),
          h(Alert, { variant: "success" }, { title: () => "成功", default: () => "修复申请已受理。" }),
          h(Alert, { variant: "warning" }, { title: () => "注意", default: () => "展厅湿度偏高。" }),
          h(Alert, { variant: "danger", closable: true }, { title: () => "湿度超标", default: () => "请立即开启除湿。" }),
        ]),
      block: true,
    },
  ],
  api: [
    {
      section: "AlertProps",
      rows: [
        { name: "variant", type: '"info" | "success" | "warning" | "danger"', default: '"info"', description: "四类状态" },
        { name: "#title", type: "slot", description: "标题：14 / 500" },
        { name: "urgent", type: "boolean", default: "false", description: "紧急提示用 role=alert（打断朗读）；一般提示用 role=status" },
        { name: "closable", type: "boolean", default: "false", description: "可关闭：点击后整条消失" },
        { name: "@close", type: "() => void", description: "关闭回调" },
        { name: "closeLabel", type: "string", default: '"关闭提示"', description: "关闭按钮的可访问名称" },
        { name: "default", type: "slot", description: "正文内容" },
      ],
    },
  ],
};

/* ---------- Empty ---------- */
const empty: DocEntry = {
  id: "empty",
  title: "Empty",
  subtitle: "空状态",
  description: "三个场景内置默认文案与 48px 线描图形：无数据（文档框）/ 无结果（放大镜）/ 无权限（挂锁）。",
  demos: [
    {
      title: "场景与操作",
      description: "title / description / action 是具名插槽；不传 title / description 时用场景默认文案。",
      code: `<Empty scene="no-results">\n  <template #title>未找到画卷</template>\n  <template #description>换个关键词试试</template>\n</Empty>\n<Empty scene="no-data">\n  <template #action><Button variant="primary">新建画卷</Button></template>\n</Empty>`,
      render: () =>
        h("span", { style: { display: "inline-flex", gap: "var(--space-xl)", flexWrap: "wrap" } }, [
          h(Empty, { scene: "no-results" }, { title: () => "未找到画卷", description: () => "换个关键词试试" }),
          h(Empty, { scene: "no-data" }, { action: () => h(Button, { variant: "primary" }, () => "新建画卷") }),
        ]),
    },
  ],
  api: [
    {
      section: "EmptyProps",
      rows: [
        { name: "scene", type: '"no-data" | "no-results" | "no-permission"', default: '"no-data"', description: "场景决定默认文案与图形" },
        { name: "#title", type: "slot", description: "标题：宋体 18；缺省用场景默认文案" },
        { name: "#description", type: "slot", description: "说明：14 text-muted；缺省用场景默认文案" },
        { name: "#action", type: "slot", description: "一个主操作（如 Button）" },
      ],
    },
  ],
};

/* ---------- Kbd ---------- */
const kbd: DocEntry = {
  id: "kbd",
  title: "Kbd",
  subtitle: "键帽",
  description: "1px 边、0 圆角、等宽 12px 键帽，用于快捷键说明。",
  demos: [
    {
      title: "快捷键组合",
      code: `<Kbd>⌘</Kbd> <Kbd>C</Kbd>`,
      render: () =>
        h("span", { style: { display: "inline-flex", alignItems: "center", gap: "var(--space-xs)" } }, [
          h("span", "复制："),
          h(Kbd, () => "⌘"),
          h(Kbd, () => "C"),
        ]),
    },
  ],
  api: [{ section: "KbdProps", rows: [{ name: "default", type: "slot", required: true, description: "键帽文字" }] }],
};

/* ---------- List ---------- */
const list: DocEntry = {
  id: "list",
  title: "List",
  subtitle: "列表",
  description: "items API 驱动：主信息超长省略、行内操作 ≤2 截断、danger 操作与链接。",
  demos: [
    {
      title: "基本用法",
      code: `<List :items="[\n  { key: '1', title: '溪山行旅图', description: '北宋 · 范宽', extra: '在展' },\n  { key: '2', title: '早春图', description: '北宋 · 郭熙', actions: [{ key: 'a', label: '详情' }] },\n  { key: '3', title: '千里江山图', description: '北宋 · 王希孟',\n    actions: [{ key: 'a', label: '下架', danger: true }, { key: 'b', label: '详情' }] },\n]" />`,
      render: () =>
        h("div", { style: { width: "100%", maxWidth: "480px" } }, [
          h(List, {
            items: [
              { key: "1", title: "溪山行旅图", description: "北宋 · 范宽", extra: "在展" },
              { key: "2", title: "早春图", description: "北宋 · 郭熙", actions: [{ key: "a", label: "详情" }] },
              {
                key: "3",
                title: "千里江山图",
                description: "北宋 · 王希孟",
                actions: [
                  { key: "a", label: "下架", danger: true },
                  { key: "b", label: "详情" },
                ],
              },
            ],
          }),
        ]),
      block: true,
    },
  ],
  api: [
    {
      section: "ListProps",
      rows: [{ name: "items", type: "ListItemData[]", required: true, description: "列表数据" }],
    },
    {
      section: "ListItemData",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "title", type: "string", required: true, description: "主信息：超长省略" },
        { name: "description", type: "string", description: "次要信息" },
        { name: "extra", type: "string", description: "行尾附加内容（如状态、徽标）" },
        { name: "actions", type: "ListAction[]", description: "行内操作：12px 下划线按钮，最多 2 个" },
      ],
    },
    {
      section: "ListAction",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "label", type: "string", required: true, description: "操作文字" },
        { name: "danger", type: "boolean", description: "危险操作转 danger 色" },
        { name: "href", type: "string", description: "传 href 渲染为链接" },
        { name: "onClick", type: "(event: MouseEvent) => void", description: "点击回调" },
      ],
    },
  ],
};

/* ---------- Accordion ---------- */
const accordion: DocEntry = {
  id: "accordion",
  title: "Accordion",
  subtitle: "手风琴",
  description: "单开语义：同一时刻至多展开一项；受控传 null 可编程全部收起。",
  demos: [
    {
      title: "基本用法",
      code: `<Accordion :items="[\n  { key: 'a', title: '什么是雨点皴?', content: '以中锋直点，密集如雨。' },\n  { key: 'b', title: '绢本如何保存?', content: '恒温恒湿，避光。' },\n  { key: 'c', title: '可以外借吗?', content: '本馆展品概不外借。', disabled: true },\n]" />`,
      render: () =>
        h("div", { style: { width: "100%", maxWidth: "480px" } }, [
          h(Accordion, {
            items: [
              { key: "a", title: "什么是雨点皴?", content: "以中锋直点，密集如雨。" },
              { key: "b", title: "绢本如何保存?", content: "恒温恒湿，避光。" },
              { key: "c", title: "可以外借吗?", content: "本馆展品概不外借。", disabled: true },
            ],
          }),
        ]),
      block: true,
    },
  ],
  api: [
    {
      section: "AccordionProps",
      rows: [
        { name: "items", type: "AccordionItem[]", required: true, description: "手风琴项" },
        { name: "v-model:openKey", type: "string | null", description: "受控展开项 key；传 null 表示全部收起" },
        { name: "defaultOpenKey", type: "string | null", description: "默认展开项（非受控）" },
        { name: "@toggle", type: "(key: string | null) => void", description: "展开项变化回调；null 表示全部收起" },
      ],
    },
    {
      section: "AccordionItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "title", type: "string", required: true, description: "标题" },
        { name: "content", type: "string", required: true, description: "内容" },
        { name: "disabled", type: "boolean", description: "禁用项不可展开" },
      ],
    },
  ],
};

/* ---------- Steps ---------- */
const steps: DocEntry = {
  id: "steps",
  title: "Steps",
  subtitle: "步骤条",
  description: "current 推导各步状态（之前 finish / 当前 process / 之后 wait）；error 空心 danger；>4 步自动转纵向。",
  demos: [
    {
      title: "基本用法",
      code: `<Steps :current="1" :items="[\n  { key: '1', title: '除尘' },\n  { key: '2', title: '揭裱' },\n  { key: '3', title: '全色' },\n  { key: '4', title: '装轴' },\n]" />`,
      render: () =>
        h("div", { style: { width: "100%" } }, [
          h(Steps, {
            current: 1,
            items: [
              { key: "1", title: "除尘" },
              { key: "2", title: "揭裱" },
              { key: "3", title: "全色" },
              { key: "4", title: "装轴" },
            ],
          }),
        ]),
      block: true,
    },
    {
      title: "错误步与纵向",
      code: `<Steps direction="vertical" :items="[\n  { key: '1', title: '除尘', description: '已完成' },\n  { key: '2', title: '揭裱', status: 'error', description: '绢丝断裂，需重新评估' },\n  { key: '3', title: '全色' },\n]" />`,
      render: () =>
        h("div", { style: { width: "100%" } }, [
          h(Steps, {
            direction: "vertical",
            items: [
              { key: "1", title: "除尘", description: "已完成" },
              { key: "2", title: "揭裱", status: "error", description: "绢丝断裂，需重新评估" },
              { key: "3", title: "全色" },
            ],
          }),
        ]),
      block: true,
    },
  ],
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
        { name: "title", type: "string", required: true, description: "步骤名" },
        { name: "description", type: "string", description: "补充说明" },
        { name: "status", type: '"wait" | "process" | "finish" | "error"', description: "显式指定状态；缺省按 current 推导" },
      ],
    },
  ],
};

/* ---------- Progress ---------- */
const progress: DocEntry = {
  id: "progress",
  title: "Progress",
  subtitle: "进度",
  description: "线形 2px 方角 / 环形 64px / 不确定态；stage 优先于百分比；reduced-motion 停动画。",
  demos: [
    {
      title: "线形",
      code: `<Progress :percent="62" show-value />\n<Progress :percent="100" stage="已完成" />\n<Progress indeterminate label="上传中" />`,
      render: () =>
        h("div", { style: { width: "280px", display: "grid", gap: "var(--space-md)" } }, [
          h(Progress, { percent: 62, showValue: true }),
          h(Progress, { percent: 100, stage: "已完成" }),
          h(Progress, { indeterminate: true, label: "上传中" }),
        ]),
      block: true,
    },
    {
      title: "环形",
      code: `<Progress type="circle" :percent="62" />`,
      render: () => h(Progress, { type: "circle", percent: 62 }),
    },
  ],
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
};

/* ---------- Skeleton ---------- */
const skeleton: DocEntry = {
  id: "skeleton",
  title: "Skeleton",
  subtitle: "骨架屏",
  description: "文本块行数或「头像 + 两行」组合骨架；呼吸 1.2s，reduced-motion 下静止。",
  demos: [
    {
      title: "两种形态",
      code: `<Skeleton :lines="3" label="加载中" />\n<Skeleton avatar label="加载中" />`,
      render: () =>
        h("div", { style: { width: "100%", display: "grid", gap: "var(--space-md)" } }, [
          h(Skeleton, { lines: 3, label: "加载中" }),
          h(Skeleton, { avatar: true, label: "加载中" }),
        ]),
      block: true,
    },
  ],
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
};

/* ---------- Statistic ---------- */
const statistic: DocEntry = {
  id: "statistic",
  title: "Statistic",
  subtitle: "数值",
  description: "28px 等宽数值；趋势强制带「上升 / 下降」文字，不只靠颜色。",
  demos: [
    {
      title: "数值与趋势",
      description: "title / suffix 是具名插槽。",
      code: `<Statistic :value="1287">\n  <template #title>馆藏宋画</template>\n</Statistic>\n<Statistic :value="3.2" :precision="1" trend="up">\n  <template #title>同比新增</template>\n  <template #suffix>%</template>\n</Statistic>\n<Statistic :value="23" trend="down" trend-text="较上月减少">\n  <template #title>待修复</template>\n</Statistic>`,
      render: () =>
        h("span", { style: { display: "inline-flex", gap: "var(--space-xl)", flexWrap: "wrap" } }, [
          h(Statistic, { value: 1287 }, { title: () => "馆藏宋画" }),
          h(Statistic, { value: 3.2, precision: 1, trend: "up" }, { title: () => "同比新增", suffix: () => "%" }),
          h(Statistic, { value: 23, trend: "down", trendText: "较上月减少" }, { title: () => "待修复" }),
        ]),
    },
  ],
  api: [
    {
      section: "StatisticProps",
      rows: [
        { name: "#title", type: "slot", description: "标题" },
        { name: "value", type: "number | string", description: "数值；传 number 时按 precision 格式化" },
        { name: "precision", type: "number", description: "小数位（value 为 number 时生效）" },
        { name: "#suffix", type: "slot", description: "单位 / 后缀" },
        { name: "trend", type: '"up" | "down"', description: "趋势方向；趋势必须带「上升 / 下降」文字" },
        { name: "trendText", type: "string", description: "趋势文字，缺省按方向取「上升 / 下降」" },
      ],
    },
  ],
};

/* ---------- Timeline ---------- */
const timeline: DocEntry = {
  id: "timeline",
  title: "Timeline",
  subtitle: "时间轴",
  description: "三态以实心 / 空心中点 / 空节点区分，不只靠颜色；时间戳 12px 等宽。",
  demos: [
    {
      title: "基本用法",
      code: `<Timeline :items="[\n  { key: '1', title: '1958 年入藏', status: 'finish', time: '1958-04' },\n  { key: '2', title: '2024 年修复立项', status: 'process', time: '2024-09' },\n  { key: '3', title: '预计 2026 年完成' },\n]" />`,
      render: () =>
        h("div", { style: { width: "100%", maxWidth: "420px" } }, [
          h(Timeline, {
            items: [
              { key: "1", title: "1958 年入藏", status: "finish", time: "1958-04" },
              { key: "2", title: "2024 年修复立项", status: "process", time: "2024-09" },
              { key: "3", title: "预计 2026 年完成" },
            ],
          }),
        ]),
      block: true,
    },
  ],
  api: [
    {
      section: "TimelineProps",
      rows: [{ name: "items", type: "TimelineItem[]", required: true, description: "时间轴数据" }],
    },
    {
      section: "TimelineItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "title", type: "string", required: true, description: "节点标题" },
        { name: "description", type: "string", description: "补充说明" },
        { name: "time", type: "string", description: "时间戳：12px 等宽" },
        { name: "status", type: '"finish" | "process" | "wait"', description: "节点状态" },
      ],
    },
  ],
};

/* ---------- Descriptions ---------- */
const descriptions: DocEntry = {
  id: "descriptions",
  title: "Descriptions",
  subtitle: "描述列表",
  description: "语义化的 dl/dt/dd 键值网格：column 多列、horizontal/vertical 布局、item span 跨列、bordered 表格线与 sm 密度；窄屏强制单列。",
  demos: [
    {
      title: "基本用法",
      description: "column 默认 3，键值同行排布；colon 控制全角冒号；title / extra 是具名插槽。",
      code: `<Descriptions colon :items="[\n  { key: 'author', label: '作者', value: '范宽' },\n  { key: 'dynasty', label: '朝代', value: '北宋' },\n  { key: 'medium', label: '材质', value: '绢本水墨' },\n  { key: 'size', label: '尺寸', value: '156 × 102.3 cm' },\n]">\n  <template #title>画作档案</template>\n</Descriptions>`,
      render: () =>
        h("div", { style: { width: "100%", maxWidth: "640px" } }, [
          h(
            Descriptions,
            {
              colon: true,
              items: [
                { key: "author", label: "作者", value: "范宽" },
                { key: "dynasty", label: "朝代", value: "北宋" },
                { key: "medium", label: "材质", value: "绢本水墨" },
                { key: "size", label: "尺寸", value: "156 × 102.3 cm" },
              ],
            },
            { title: () => "画作档案" },
          ),
        ]),
      block: true,
    },
    {
      title: "带边框与跨列",
      description: "bordered 为 1px 表格线 + 键列底色（不显示冒号）；item span 跨列，放不下当前行时换行起排。",
      code: `<Descriptions bordered :items="[\n  { key: 'author', label: '作者', value: '范宽' },\n  { key: 'dynasty', label: '朝代', value: '北宋' },\n  { key: 'medium', label: '材质', value: '绢本水墨', span: 2 },\n  { key: 'seal', label: '印记', value: '「御书之宝」', span: 2 },\n]">\n  <template #title>溪山行旅</template>\n  <template #extra><Text size="xs" type="muted">馆藏</Text></template>\n</Descriptions>`,
      render: () =>
        h("div", { style: { width: "100%", maxWidth: "640px" } }, [
          h(
            Descriptions,
            {
              bordered: true,
              items: [
                { key: "author", label: "作者", value: "范宽" },
                { key: "dynasty", label: "朝代", value: "北宋" },
                { key: "medium", label: "材质", value: "绢本水墨", span: 2 },
                { key: "seal", label: "印记", value: "「御书之宝」", span: 2 },
              ],
            },
            { title: () => "溪山行旅", extra: () => h(Text, { size: "xs", type: "muted" }, () => "馆藏") },
          ),
        ]),
      block: true,
    },
    {
      title: "垂直布局与紧凑密度",
      description: 'layout="vertical" 键上值下；size="sm" 收窄 bordered 单元格内距。',
      code: `<Descriptions bordered layout="vertical" size="sm" :items="[\n  { key: 'author', label: '作者', value: '范宽' },\n  { key: 'dynasty', label: '朝代', value: '北宋' },\n  { key: 'medium', label: '材质', value: '绢本，设色' },\n]">\n  <template #title>雪景寒林</template>\n</Descriptions>`,
      render: () =>
        h("div", { style: { width: "100%", maxWidth: "640px" } }, [
          h(
            Descriptions,
            {
              bordered: true,
              layout: "vertical",
              size: "sm",
              items: [
                { key: "author", label: "作者", value: "范宽" },
                { key: "dynasty", label: "朝代", value: "北宋" },
                { key: "medium", label: "材质", value: "绢本，设色" },
              ],
            },
            { title: () => "雪景寒林" },
          ),
        ]),
      block: true,
    },
  ],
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
        { name: "#title", type: "slot", description: "标题" },
        { name: "#extra", type: "slot", description: "标题行右侧内容" },
        { name: "labelStyle", type: "CSSProperties", description: "键的自定义样式" },
        { name: "contentStyle", type: "CSSProperties", description: "值的自定义样式" },
      ],
    },
    {
      section: "DescriptionsItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "label", type: "string", required: true, description: "键" },
        { name: "value", type: "string", required: true, description: "值" },
        { name: "span", type: "number", description: "跨列数：默认 1，截断到 column；当前行放不下则换行起排" },
      ],
    },
  ],
};

/* ---------- Result ---------- */
const result: DocEntry = {
  id: "result",
  title: "Result",
  subtitle: "结果",
  description: "success / error / 404 / no-permission 四态图形与默认文案；主次操作可纵向堆叠并以 1px 线分隔。",
  demos: [
    {
      title: "成功与失败",
      description: "primaryAction / secondaryAction / description 是具名插槽。",
      code: `<Result status="success">\n  <template #title>提交成功</template>\n  <template #description>修复申请已受理。</template>\n  <template #primaryAction><Button variant="primary">查看进度</Button></template>\n  <template #secondaryAction><Button>返回列表</Button></template>\n</Result>`,
      render: () =>
        h("div", { style: { width: "100%" } }, [
          h(
            Result,
            { status: "success" },
            {
              title: () => "提交成功",
              description: () => "修复申请已受理。",
              primaryAction: () => h(Button, { variant: "primary" }, () => "查看进度"),
              secondaryAction: () => h(Button, () => "返回列表"),
            },
          ),
        ]),
      block: true,
    },
    {
      title: "404",
      code: `<Result status="404">\n  <template #primaryAction><Button>返回首页</Button></template>\n</Result>`,
      render: () =>
        h("div", { style: { width: "100%" } }, [
          h(Result, { status: "404" }, { primaryAction: () => h(Button, () => "返回首页") }),
        ]),
      block: true,
    },
  ],
  api: [
    {
      section: "ResultProps",
      rows: [
        { name: "status", type: '"success" | "error" | "404" | "no-permission"', required: true, description: "结果状态；四态图形与默认标题" },
        { name: "#title", type: "slot", description: "标题；缺省用状态默认文案" },
        { name: "#description", type: "slot", description: "说明文字" },
        { name: "#primaryAction", type: "slot", description: "主操作" },
        { name: "#secondaryAction", type: "slot", description: "次操作；纵向排列时与主操作之间以 1px 线分隔" },
        { name: "stacked", type: "boolean", default: "false", description: "操作纵向堆叠（默认横向）" },
      ],
    },
  ],
};

export const displayDocs: Record<string, DocEntry> = {
  avatar,
  badge,
  card,
  alert,
  empty,
  kbd,
  list,
  accordion,
  steps,
  progress,
  skeleton,
  statistic,
  timeline,
  descriptions,
  result,
};
