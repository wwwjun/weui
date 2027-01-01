import { h, ref, defineComponent } from "vue";
import type { DocEntry } from "../types";
import {
  Dropdown, Tooltip, Popover, Popconfirm, Select, Modal, Drawer,
  Toast, Notification, Button, Paragraph,
} from "../../src/index";
import type { SelectOption, ToastType } from "../../src/index";

const options: SelectOption[] = [
  { value: "shan", label: "山水画" },
  { value: "hua", label: "花鸟册" },
  { value: "ren", label: "人物卷" },
  { value: "mo", label: "墨竹" },
];

const dropdown: DocEntry = {
  id: "dropdown",
  title: "Dropdown",
  subtitle: "下拉菜单",
  description: "点击触发器展开的锚点菜单：role=menu + 上下键漫游；危险项 1px 线隔离；elevation-lg 投影。",
  demos: [
    {
      title: "基本用法",
      code: `<Dropdown
  arrow
  :items="[
    { key: 'share', label: '分享' },
    { key: 'rename', label: '重命名' },
    { key: 'del', label: '删除', danger: true },
  ]"
>
  <template #trigger="{ open, toggle }">
    <Button :aria-expanded="open" @click="toggle">更多操作</Button>
  </template>
</Dropdown>`,
      render: () =>
        h(Dropdown, {
          arrow: true,
          items: [
            { key: "share", label: "分享" },
            { key: "rename", label: "重命名" },
            { key: "del", label: "删除", danger: true },
          ],
        }, {
          trigger: ({ open, toggle }: { open: boolean; toggle: () => void }) =>
            h(Button, { "aria-expanded": open, onClick: toggle }, () => "更多操作"),
        }),
    },
    {
      title: "带图标菜单项",
      description: "icon 字段为图标名（Vue 版是 string，非节点）；危险项文字转 danger 色。",
      code: `<Dropdown
  arrow
  :items="[
    { key: 'share', label: '分享', icon: 'right' },
    { key: 'rename', label: '重命名', icon: 'edit' },
    { key: 'del', label: '删除', icon: 'close', danger: true },
  ]"
>
  <template #trigger="{ open, toggle }">
    <Button variant="ghost" :aria-expanded="open" @click="toggle">画卷操作</Button>
  </template>
</Dropdown>`,
      render: () =>
        h(Dropdown, {
          arrow: true,
          items: [
            { key: "share", label: "分享", icon: "right" },
            { key: "rename", label: "重命名", icon: "edit" },
            { key: "del", label: "删除", icon: "close", danger: true },
          ],
        }, {
          trigger: ({ open, toggle }: { open: boolean; toggle: () => void }) =>
            h(Button, { variant: "ghost", "aria-expanded": open, onClick: toggle }, () => "画卷操作"),
        }),
    },
  ],
  api: [
    {
      section: "DropdownProps",
      rows: [
        { name: "items", type: "DropdownItem[]", required: true, description: "菜单项" },
        { name: "v-model:open", type: "boolean", description: "受控打开状态；非受控用 defaultOpen" },
        { name: "defaultOpen", type: "boolean", default: "false", description: "非受控初始打开状态" },
        { name: "placement", type: '"top" | "top-start" | … | "left" | "right"', default: '"bottom-start"', description: "首选位置；放不下自动翻转 / 贴边收齐" },
        { name: "arrow", type: "boolean", default: "false", description: "触发器右侧追加下箭头（点箭头同样开合，展开旋转 180°）" },
        { name: "@select", type: "(key: string) => void", description: "选中某项（disabled 不触发）；选中后自动关闭" },
        { name: "@openChange", type: "(open: boolean) => void", description: "打开状态变化回调" },
        { name: "#trigger", type: "slot", description: "触发器插槽，slot props: { open, toggle }；需渲染单个元素并自行绑定 aria-expanded 与 @click=\"toggle\"" },
      ],
    },
    {
      section: "DropdownItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "label", type: "string", required: true, description: "菜单项文字（Vue 版为 string）" },
        { name: "icon", type: "string", description: "前置 16px 线描图标的图标名" },
        { name: "danger", type: "boolean", description: "危险操作（删除等）：danger 文字色 + 上方 1px 隔离线" },
        { name: "disabled", type: "boolean", description: "禁用项" },
      ],
    },
  ],
};

const tooltip: DocEntry = {
  id: "tooltip",
  title: "Tooltip",
  subtitle: "提示",
  description: "墨色底 + 底部 4px 箭头的悬停提示；悬停 / 聚焦显示，关闭时不抢焦点。",
  demos: [
    {
      title: "基本用法",
      code: `<Tooltip title="装裱术语：以薄纸托画心">
  <Button variant="ghost">悬停提示</Button>
</Tooltip>`,
      render: () =>
        h(Tooltip, { title: "装裱术语：以薄纸托画心" }, () =>
          h(Button, { variant: "ghost" }, () => "悬停提示")
        ),
    },
  ],
  api: [
    {
      section: "TooltipProps",
      rows: [
        { name: "title", type: "string", required: true, description: "提示文案（Vue 版为 string prop）" },
        { name: "v-model:open", type: "boolean", description: "受控显示状态；缺省由悬停 / 聚焦驱动" },
        { name: "placement", type: '"top" | "top-start" | … | "left" | "right"', default: '"top"', description: "首选位置（箭头在提示底部）" },
        { name: "(default)", type: "slot", description: "触发器内容；纯文本时包一层可聚焦的触发器元素" },
      ],
    },
  ],
};

const popover: DocEntry = {
  id: "popover",
  title: "Popover",
  subtitle: "气泡卡片",
  description: "点击触发、可带标题的锚点面板；无 title 时建议传 ariaLabel。",
  demos: [
    {
      title: "基本用法",
      code: `<Popover title="装裱说明" aria-label="装裱说明">
  <template #trigger="{ open, toggle }">
    <Button variant="ghost" :aria-expanded="open" @click="toggle">说明</Button>
  </template>
  以宋锦包边，四角加护。
</Popover>`,
      render: () =>
        h(Popover, { title: "装裱说明" }, {
          trigger: ({ open, toggle }: { open: boolean; toggle: () => void }) =>
            h(Button, { variant: "ghost", "aria-expanded": open, onClick: toggle }, () => "说明"),
          default: () => "以宋锦包边，四角加护。",
        }),
    },
  ],
  api: [
    {
      section: "PopoverProps",
      rows: [
        { name: "title", type: "string", description: "面板标题，可选；有 title 时 aria-labelledby 关联，无 title 时用 ariaLabel" },
        { name: "ariaLabel", type: "string", description: "面板的可访问名称（无 title 时建议提供）" },
        { name: "v-model:open", type: "boolean", description: "受控打开状态；非受控用 defaultOpen" },
        { name: "defaultOpen", type: "boolean", default: "false", description: "非受控初始打开状态" },
        { name: "placement", type: '"top" | "top-start" | … | "left" | "right"', default: '"bottom-start"', description: "首选位置" },
        { name: "#trigger", type: "slot", description: "触发器插槽，slot props: { open, toggle }；需自行绑定 @click=\"toggle\"" },
        { name: "(default)", type: "slot", description: "面板内容" },
      ],
    },
  ],
};

const popconfirm: DocEntry = {
  id: "popconfirm",
  title: "Popconfirm",
  subtitle: "气泡确认",
  description: "轻量二次确认：默认焦点在取消；danger 变体确认按钮转危险形态。",
  demos: [
    {
      title: "危险确认",
      code: `<Popconfirm
  title="确定删除？"
  description="删除后不可恢复。"
  danger
  ok-text="删除"
  @confirm="doDelete"
>
  <template #trigger="{ open, toggle }">
    <Button variant="danger" :aria-expanded="open" @click="toggle">删除画卷</Button>
  </template>
</Popconfirm>`,
      render: () =>
        h(Popconfirm, {
          title: "确定删除？",
          description: "删除后不可恢复。",
          danger: true,
          okText: "删除",
          onConfirm: () => undefined,
        }, {
          trigger: ({ open, toggle }: { open: boolean; toggle: () => void }) =>
            h(Button, { variant: "danger", "aria-expanded": open, onClick: toggle }, () => "删除画卷"),
        }),
    },
  ],
  api: [
    {
      section: "PopconfirmProps",
      rows: [
        { name: "title", type: "string", required: true, description: "标题：确认问句" },
        { name: "description", type: "string", description: "补充说明，可选" },
        { name: "okText / cancelText", type: "string", default: "'确认' / '取消'", description: "确认 / 取消按钮文字" },
        { name: "danger", type: "boolean", default: "false", description: "危险确认：确认按钮转 danger 形态" },
        { name: "v-model:open", type: "boolean", description: "受控打开状态；非受控用 defaultOpen" },
        { name: "defaultOpen", type: "boolean", default: "false", description: "非受控初始打开状态" },
        { name: "placement", type: '"top" | "top-start" | … | "left" | "right"', default: '"bottom-start"', description: "首选位置" },
        { name: "@confirm / @cancel", type: "() => void", description: "确认 / 取消回调（两者都会关闭面板）" },
        { name: "#trigger", type: "slot", description: "触发器插槽，slot props: { open, toggle }" },
      ],
    },
  ],
};

const select: DocEntry = {
  id: "select",
  title: "Select",
  subtitle: "选择器",
  description: "下划线触发器 + 箭头 180° 旋转；单 / 多选；多选回显弱化标签可移除，>3 折叠 +N；matchWidth。",
  demos: [
    {
      title: "单选与多选",
      code: `<Select v-model:value="single" :options="options" label="画类" />
<Select v-model:value="multi" :options="options" multiple label="多选" />`,
      render: () =>
        h("div", { class: "ax-flex ax-flex-col ax-gap-4" }, [
          h(Select, { options, defaultValue: ["shan"], label: "画类" }),
          h(Select, { options, defaultValue: ["shan", "hua"], multiple: true, label: "多选" }),
        ]),
    },
  ],
  api: [
    {
      section: "SelectProps",
      rows: [
        { name: "options", type: "SelectOption[]", required: true, description: "选项数据" },
        { name: "v-model:value", type: "string[]", description: "选中值；内部统一为数组（单选时长度 ≤ 1）" },
        { name: "defaultValue", type: "string[]", default: "[]", description: "非受控初始值" },
        { name: "multiple", type: "boolean", default: "false", description: "多选：面板保持打开，回显弱化标签可移除，>3 折叠 +N" },
        { name: "placeholder", type: "string", description: "占位文字" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "label", type: "string", description: "标签在上" },
        { name: "@change", type: "(value: string[]) => void", description: "选中值变化回调" },
      ],
    },
    {
      section: "SelectOption",
      rows: [
        { name: "value", type: "string", required: true, description: "选项值" },
        { name: "label", type: "string", required: true, description: "选项文字（Vue 版为 string）" },
        { name: "disabled", type: "boolean", description: "禁用选项" },
      ],
    },
  ],
};

const ModalDemo = defineComponent({
  name: "ModalDemo",
  setup() {
    const open = ref(false);
    const confirm = ref(false);
    return () =>
      h("div", { class: "doc-overlay-box" }, [
        h(Button, { onClick: () => (open.value = true) }, () => "打开对话框"),
        h(Button, { variant: "ghost", onClick: () => (confirm.value = true) }, () => "确认形态"),
        h("p", null, "遮罩与面板 Teleport 到 body（Vue 版无 container prop），并锁定页面滚动。"),
        h(Modal, {
          open: open.value,
          "onUpdate:open": (v: boolean) => (open.value = v),
          onCancel: () => (open.value = false),
        }, {
          title: () => "题跋考证",
          default: () => h(Paragraph, () => "此卷经明人重裱，原签已失。"),
          footer: () => h(Button, { onClick: () => (open.value = false) }, () => "关闭"),
        }),
        h(Modal, {
          open: confirm.value,
          "onUpdate:open": (v: boolean) => (confirm.value = v),
          confirm: true,
          danger: true,
          okText: "删除",
          onOk: () => (confirm.value = false),
          onCancel: () => (confirm.value = false),
        }, {
          title: () => "删除画卷？",
          default: () => h(Paragraph, () => "删除后不可恢复。"),
        }),
      ]);
  },
});

const modal: DocEntry = {
  id: "modal",
  title: "Modal",
  subtitle: "对话框",
  description: "480 宽模态层：遮罩 scrim、滚动锁、焦点锁与 Esc；确认形态带 24px 圆形「？」徽章。",
  demos: [
    {
      title: "普通与确认形态",
      description: "Esc / 遮罩点击 / 关闭按钮三路径都会走 @cancel。",
      code: `<Modal v-model:open="open" @cancel="onCancel">
  <template #title>题跋考证</template>
  <Paragraph>此卷经明人重裱，原签已失。</Paragraph>
  <template #footer>
    <Button @click="open = false">关闭</Button>
  </template>
</Modal>
<Modal v-model:open="confirm" confirm danger ok-text="删除" @ok="doDelete">
  <template #title>删除画卷？</template>
  <Paragraph>删除后不可恢复。</Paragraph>
</Modal>`,
      render: () => h(ModalDemo),
    },
  ],
  api: [
    {
      section: "ModalProps",
      rows: [
        { name: "v-model:open", type: "boolean", required: true, description: "受控显示" },
        { name: "confirm", type: "boolean", default: "false", description: "确认形态：标题前置 24px 圆形「？」徽章，底部固定确认/取消两按钮" },
        { name: "danger", type: "boolean", default: "false", description: "危险确认：徽章与确认按钮转 danger" },
        { name: "okText / cancelText", type: "string", default: "'确认' / '取消'", description: "确认 / 取消按钮文字" },
        { name: "width", type: "number | string", default: "—", description: "面板宽度，≤ 480" },
        { name: "closeOnScrim", type: "boolean", default: "true", description: "点击遮罩关闭" },
        { name: "@ok", type: "() => void", description: "确认回调" },
        { name: "@cancel", type: "() => void", description: "取消回调（Esc / 遮罩点击也走取消）" },
        { name: "#title", type: "slot", description: "标题插槽" },
        { name: "(default)", type: "slot", description: "正文内容" },
        { name: "#footer", type: "slot", description: "底部操作插槽（非确认形态）" },
      ],
    },
  ],
};

const DrawerDemo = defineComponent({
  name: "DrawerDemo",
  setup() {
    const open = ref(false);
    return () =>
      h("div", { class: "doc-overlay-box" }, [
        h(Button, { onClick: () => (open.value = true) }, () => "打开侧栏"),
        h("p", null, "抽屉从视口右侧滑入（Teleport 到 body），不遮盖文档页。"),
        h(Drawer, {
          open: open.value,
          "onUpdate:open": (v: boolean) => (open.value = v),
          onClose: () => (open.value = false),
        }, {
          title: () => "画卷清单",
          default: () => h(Paragraph, () => "共 12 卷，其中 3 卷待修复。"),
          footer: () => h(Button, { variant: "primary", onClick: () => (open.value = false) }, () => "完成"),
        }),
      ]);
  },
});

const drawer: DocEntry = {
  id: "drawer",
  title: "Drawer",
  subtitle: "抽屉",
  description: "400 宽侧滑面板：left / right 双向；非贴边侧 2px 圆角；关闭按钮 / Esc / 遮罩三路径。",
  demos: [
    {
      title: "基本用法",
      code: `<Drawer v-model:open="open" @close="onClose">
  <template #title>画卷清单</template>
  <Paragraph>共 12 卷，其中 3 卷待修复。</Paragraph>
  <template #footer>
    <Button variant="primary" @click="open = false">完成</Button>
  </template>
</Drawer>`,
      render: () => h(DrawerDemo),
    },
  ],
  api: [
    {
      section: "DrawerProps",
      rows: [
        { name: "v-model:open", type: "boolean", required: true, description: "受控显示" },
        { name: "placement", type: '"left" | "right"', default: '"right"', description: "侧滑方向" },
        { name: "closeOnScrim", type: "boolean", default: "true", description: "点击遮罩关闭" },
        { name: "@close", type: "() => void", required: true, description: "关闭回调（关闭按钮 / Esc / 遮罩三路径）" },
        { name: "#title", type: "slot", description: "标题插槽" },
        { name: "(default)", type: "slot", description: "内容" },
        { name: "#footer", type: "slot", description: "底部操作插槽" },
      ],
    },
  ],
};

const ToastDemo = defineComponent({
  name: "ToastDemo",
  setup() {
    const key = ref(0);
    const type = ref<ToastType>("success");
    const show = (t: ToastType) => {
      type.value = t;
      key.value += 1;
    };
    return () =>
      h("div", { class: "doc-overlay-box" }, [
        h("div", { style: "display: flex; gap: var(--space-sm); flex-wrap: wrap" }, [
          h(Button, { onClick: () => show("success") }, () => "成功"),
          h(Button, { variant: "danger", onClick: () => show("danger") }, () => "失败"),
          h(Button, { variant: "ghost", onClick: () => show("warning") }, () => "警告"),
          h(Button, { variant: "ghost", onClick: () => show("info") }, () => "提示"),
        ]),
        h("p", null, "Toast 出现在视口底部居中（Teleport 到 body）。"),
        key.value > 0
          ? h(Toast, {
              key: key.value,
              defaultOpen: true,
              type: type.value,
              "onUpdate:open": () => undefined,
            }, () =>
              type.value === "success" ? "已保存到草稿箱"
              : type.value === "danger" ? "保存失败，请重试"
              : type.value === "warning" ? "画卷尺寸超过建议值"
              : "三千年读史，不外功名利禄"
            )
          : null,
      ]);
  },
});

const ToastAdvancedDemo = defineComponent({
  name: "ToastAdvancedDemo",
  setup() {
    const key = ref(0);
    const show = () => (key.value += 1);
    return () =>
      h("div", { class: "doc-overlay-box" }, [
        h("div", { style: "display: flex; gap: var(--space-sm); flex-wrap: wrap" }, [
          h(Button, { variant: "ghost", onClick: show }, () => "顶部提示"),
          h(Button, { variant: "ghost", onClick: show }, () => "屏幕正中"),
          h(Button, { variant: "ghost", onClick: show }, () => "不自动消失"),
        ]),
        key.value > 0
          ? h(Toast, {
              key: key.value,
              defaultOpen: true,
              closable: true,
              duration: key.value % 3 === 0 ? 0 : 3000,
              position: key.value % 3 === 1 ? "top" : key.value % 3 === 2 ? "center" : "bottom",
              offset: key.value % 3 === 1 ? 24 : undefined,
              "onUpdate:open": () => undefined,
            }, () => (key.value % 3 === 0 ? "常驻提示：点击右侧 × 关闭" : "三千年读史，不外功名利禄"))
          : null,
      ]);
  },
});

const toast: DocEntry = {
  id: "toast",
  title: "Toast",
  subtitle: "轻提示",
  description:
    "轻反馈浮层：type 状态图标（success/danger/warning/info）、位置（顶部 / 底部 / 屏幕正中）与偏移、duration=0 常驻不消失、closable 关闭按钮；elevation-lg 投影、role=status 播报。",
  demos: [
    {
      title: "状态图标",
      description: "type 决定前置图标与颜色：success ✓ / danger ⊗ / warning ⚠ / info ⓘ；点击按钮在底部弹出对应类型。",
      code: `<Toast default-open type="success">已保存到草稿箱</Toast>
<Toast default-open type="danger">保存失败，请重试</Toast>`,
      render: () => h(ToastDemo),
    },
    {
      title: "位置、偏移与常驻",
      description: "三个按钮分别演示顶部（offset 24）/ 屏幕正中 / duration=0 不自动消失（配合 closable 手动关闭）。",
      code: `<Toast position="top" :offset="24">顶部提示</Toast>
<Toast position="center">屏幕正中</Toast>
<Toast :duration="0" closable>常驻提示：点击右侧 × 关闭</Toast>`,
      render: () => h(ToastAdvancedDemo),
    },
  ],
  api: [
    {
      section: "ToastProps",
      rows: [
        { name: "v-model:open", type: "boolean", description: "受控显示；非受控用 defaultOpen" },
        { name: "defaultOpen", type: "boolean", default: "false", description: "非受控初始显示" },
        { name: "duration", type: "number", default: "4000", description: "自动消失毫秒数；0 表示不自动消失（配合 closable 手动关闭）" },
        { name: "position", type: '"bottom" | "top" | "center"', default: '"bottom"', description: "出现位置：底部居中 / 顶部居中 / 屏幕正中" },
        { name: "offset", type: "number | string", description: "距对应屏幕边缘的偏移（数字按 px；center 时忽略），默认主题 space-lg" },
        { name: "type", type: '"success" | "danger" | "warning" | "info"', description: "状态类型：显示前置彩色图标" },
        { name: "closable", type: "boolean", default: "false", description: "显示右侧关闭按钮（aria-label=关闭）" },
        { name: "(default)", type: "slot", description: "提示内容（Vue 版为默认插槽）" },
      ],
    },
  ],
};

const NotificationDemo = defineComponent({
  name: "NotificationDemo",
  setup() {
    const key = ref(0);
    const type = ref<"success" | "danger">("success");
    const show = (t: "success" | "danger") => {
      type.value = t;
      key.value += 1;
    };
    return () =>
      h("div", { class: "doc-overlay-box" }, [
        h("div", { style: "display: flex; gap: var(--space-sm); flex-wrap: wrap" }, [
          h(Button, { variant: "ghost", onClick: () => show("success") }, () => "成功通知"),
          h(Button, { variant: "danger", onClick: () => show("danger") }, () => "错误通知"),
        ]),
        h("p", null, "通知堆叠在视口右上角（共享堆叠容器），多次点击可堆叠。"),
        key.value > 0
          ? h(Notification, {
              key: key.value,
              defaultOpen: true,
              type: type.value,
              duration: 5000,
            }, {
              title: () => (type.value === "success" ? "画卷已生成" : "生成失败"),
              default: () => (type.value === "success" ? "点击查看详情。" : "网络超时，请稍后重试。"),
            })
          : null,
      ]);
  },
});

const notification: DocEntry = {
  id: "notification",
  title: "Notification",
  subtitle: "通知",
  description: "右上角共享堆叠容器（#ax-notification-stack）：360 宽、状态圆点并入标题行，8s 或手动关闭。",
  demos: [
    {
      title: "基本用法",
      description: "点击按钮在右上角弹出通知；多次点击可堆叠。",
      code: `<Notification default-open type="success" :duration="5000">
  <template #title>画卷已生成</template>
  点击查看详情。
</Notification>`,
      render: () => h(NotificationDemo),
    },
  ],
  api: [
    {
      section: "NotificationProps",
      rows: [
        { name: "type", type: '"success" | "danger"', default: '"success"', description: "状态圆点颜色（并入标题行）" },
        { name: "v-model:open", type: "boolean", description: "受控显示；非受控用 defaultOpen" },
        { name: "defaultOpen", type: "boolean", default: "false", description: "非受控初始显示" },
        { name: "duration", type: "number", default: "8000", description: "自动关闭毫秒数" },
        { name: "@close", type: "() => void", description: "关闭回调" },
        { name: "#title", type: "slot", description: "通知标题插槽（状态圆点并入标题行）" },
        { name: "(default)", type: "slot", description: "通知内容" },
      ],
    },
  ],
};

export const overlayDocs: Record<string, DocEntry> = {
  dropdown,
  tooltip,
  popover,
  popconfirm,
  select,
  modal,
  drawer,
  toast,
  notification,
};
