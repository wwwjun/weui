import { h, ref, defineComponent } from "vue";
import {
  Image, Carousel, TimePicker, BackTop, FloatButton, FloatButtonGroup,
  Banner, Icon, Link,
} from "../../src/index";
import type { DocEntry } from "../types";

/** BackTop 容器内滚动 demo：外层 relative 包裹滚动区，按钮覆盖在滚动区右下（不随内容滚动） */
const BackTopBoxDemo = defineComponent({
  name: "BackTopBoxDemo",
  setup() {
    const scrollRef = ref<HTMLDivElement | null>(null);
    return () =>
      h("div", { class: "doc-backtop-wrap" }, [
        h("div", { ref: scrollRef, class: "doc-backtop-scroll" }, [
          h("p", { style: "margin: 0 0 var(--space-sm)" }, "向下滚动这个方框（约 240px 高、内容 600px+）。"),
          ...Array.from({ length: 10 }, (_, i) =>
            h("p", { key: i, style: "margin: 0 0 var(--space-sm); color: var(--color-text-muted)" },
              `第 ${i + 1} 段：山水之间，笔墨为舟。滚动超过 80px 后，右下角出现回顶按钮。`)
          ),
        ]),
        h(BackTop, { visibilityHeight: 80, target: () => scrollRef.value as HTMLElement }),
      ]);
  },
});

/** Image demo：内联 SVG 封面图，离线也能稳定展示 */
const COVER =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#43554A"/><text x="320" y="196" fill="#FBF8F0" font-family="serif" font-size="64" text-anchor="middle">AxImage</text></svg>`,
  );

const image: DocEntry = {
  id: "image",
  title: "Image",
  subtitle: "图片",
  description: "固定比例容器防抖动：加载占位、失败同比例 1px 虚线框 + 整块可点重试；点击原图弹 Modal 预览。",
  demos: [
    {
      title: "加载与失败",
      description: "alt 必填；preview 可关闭。",
      code: `<Image :src="cover" alt="青瓷碗示例图" />
<Image src="https://broken.example/none.png" alt="必然失败图" :preview="false" />`,
      render: () =>
        h("div", { class: "ax-flex ax-flex-col ax-gap-3" }, [
          h("div", { style: "width: 240px" }, h(Image, { src: COVER, alt: "青瓷碗示例图" })),
          h("div", { style: "width: 240px" }, h(Image, { src: "https://broken.example/none.png", alt: "必然失败图", preview: false })),
        ]),
    },
  ],
  api: [
    {
      section: "ImageProps",
      rows: [
        { name: "src", type: "string", required: true, description: "图片地址" },
        { name: "alt", type: "string", required: true, description: "必填替代文本" },
        { name: "ratio", type: "string", default: "'16 / 9'", description: "固定比例（CSS aspect-ratio 值）；固定比例容器防抖动" },
        { name: "preview", type: "boolean", default: "true", description: "点击原图弹出 Modal 预览" },
      ],
    },
  ],
};

const carousel: DocEntry = {
  id: "carousel",
  title: "Carousel",
  subtitle: "轮播",
  description: "16:9 固定比例容器 + translateX 轨道：左右箭头与键盘 ←→；自动播放底线 5s、悬停暂停、提供暂停按钮；reduced-motion 强制关闭。",
  demos: [
    {
      title: "基本用法",
      description: "slides 为 VNode 数组（Vue 版以数组传入，与视觉顺序一致）。",
      code: `<Carousel aria-label="馆藏轮播" :slides="[h('div', '《溪山行旅》'), h('div', '《早春图》')]" />`,
      render: () =>
        h(
          "div",
          { style: "width: 480px" },
          h(Carousel, {
            ariaLabel: "馆藏轮播",
            slides: [
              h("div", { style: "padding: var(--space-xl); text-align: center" }, "《溪山行旅》"),
              h("div", { style: "padding: var(--space-xl); text-align: center" }, "《早春图》"),
              h("div", { style: "padding: var(--space-xl); text-align: center" }, "《千里江山》"),
            ],
          })
        ),
    },
  ],
  api: [
    {
      section: "CarouselProps",
      rows: [
        { name: "slides", type: "VNode[]", required: true, description: "幻灯片内容数组（Vue 版为 VNode[]），与视觉顺序一致" },
        { name: "interval", type: "number", default: "5000", description: "自动播放间隔（ms）；规范底线 5s，传入更小值会被抬到 5000" },
        { name: "autoplay", type: "boolean", default: "true", description: "是否自动播放；reduced-motion 环境下强制关闭" },
        { name: "showArrows", type: "boolean", default: "true", description: "是否显示左右箭头" },
        { name: "ariaLabel", type: "string", required: true, description: "无障碍名称" },
        { name: "@change", type: "(index: number) => void", description: "切换回调" },
      ],
    },
  ],
};

const timePicker: DocEntry = {
  id: "time-picker",
  title: "TimePicker",
  subtitle: "时间选择",
  description: "手输 + Floating 时 / 分双列面板（列宽 64 / 高 320）：列内 ↑↓/Home/End 漫游，Enter 规范化提交手输。",
  demos: [
    {
      title: "基本用法",
      code: `<TimePicker default-value="09:30" />
<TimePicker :minute-step="15" placeholder="每 15 分钟" />`,
      render: () =>
        h("div", { class: "ax-flex ax-flex-col ax-gap-3" }, [
          h(TimePicker, { defaultValue: "09:30" }),
          h(TimePicker, { minuteStep: 15, placeholder: "每 15 分钟" }),
        ]),
    },
  ],
  api: [
    {
      section: "TimePickerProps",
      rows: [
        { name: "v-model:value", type: "string", description: "「HH:mm」格式（受控 / 非受控两用）" },
        { name: "defaultValue", type: "string", description: "非受控初始值" },
        { name: "@change", type: "(time, prev) => void", description: "变化回调（双参数）" },
        { name: "minuteStep", type: "number", default: "1", description: "分钟间隔（1 / 5 / 15 等）" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "placeholder", type: "string", description: "占位文字" },
      ],
    },
  ],
};

const backTop: DocEntry = {
  id: "back-top",
  title: "BackTop",
  subtitle: "回到顶部",
  description: "滚动超过 visibilityHeight（默认 400px）时出现在右下固定 24；点击平滑回顶（尊重 reduced-motion）。传 target 可跟随任意滚动容器。",
  demos: [
    {
      title: "容器内滚动",
      description: "传 target 监听局部滚动容器：在下方框内滚动，按钮出现在框内右下。",
      code: `const boxRef = ref<HTMLDivElement | null>(null);

<div class="doc-backtop-box">
  <p>…内容撑出滚动…</p>
  <BackTop :visibility-height="80" :target="() => boxRef!" />
</div>`,
      render: () => h(BackTopBoxDemo),
    },
    {
      title: "跟随页面滚动",
      description: "默认跟随视口：滚动本页超过 100px 后，出现在视口右下角。",
      code: `<BackTop :visibility-height="100" />`,
      render: () =>
        h(
          "div",
          { style: "height: 120px; display: flex; align-items: center" },
          h("span", { style: "color: var(--color-text-muted); font-size: var(--text-sm)" }, "滚动本页试试 → 视口右下角"),
          h(BackTop, { visibilityHeight: 100 })
        ),
    },
  ],
  api: [
    {
      section: "BackTopProps",
      rows: [
        { name: "visibilityHeight", type: "number", default: "400", description: "滚动超过该值（px）时出现" },
        { name: "target", type: "() => HTMLElement", description: "滚动容器 getter；缺省跟随视口（window），传入后监听其滚动、点击回滚该容器（配合外层 position:relative）" },
        { name: "@click", type: "() => void", description: "点击回调" },
      ],
    },
  ],
};

const floatButton: DocEntry = {
  id: "float-button",
  title: "FloatButton",
  subtitle: "悬浮按钮",
  description: "48px action 底反色图标方按钮，固定右下（BackTop 上方 56）；FloatButtonGroup 纵向堆叠，同屏 ≤ 1 组。",
  demos: [
    {
      title: "按钮与分组",
      description: "ariaLabel 必填（悬浮按钮没有可见文字）；dot 显示 8px danger 圆点徽标。按钮图标走默认插槽。",
      code: `<FloatButtonGroup>
  <FloatButton aria-label="新建画卷" @click="doCreate">
    <Icon name="plus" />
  </FloatButton>
  <FloatButton aria-label="消息通知" dot @click="doNotify">
    <Icon name="edit" />
  </FloatButton>
</FloatButtonGroup>`,
      render: () =>
        h("div", { class: "doc-floatbox" }, [
          h("span", { style: "color: var(--color-text-muted); font-size: var(--text-sm)" }, "悬浮按钮组（画布右下）"),
          h(FloatButtonGroup, () => [
            h(FloatButton, { ariaLabel: "新建画卷", onClick: () => undefined }, () => h(Icon, { name: "plus" })),
            h(FloatButton, { ariaLabel: "消息通知", dot: true, onClick: () => undefined }, () => h(Icon, { name: "edit" })),
          ]),
        ]),
    },
  ],
  api: [
    {
      section: "FloatButtonProps",
      rows: [
        { name: "ariaLabel", type: "string", required: true, description: "无障碍名称必填：悬浮按钮没有可见文字" },
        { name: "(default)", type: "slot", required: true, description: "按钮内容插槽，通常为 <Icon name=\"...\" />" },
        { name: "@click", type: "() => void", description: "点击回调" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用（五态同 Button）" },
        { name: "dot", type: "boolean", default: "false", description: "显示 8px danger 圆点徽标（有新内容）" },
      ],
    },
    {
      section: "FloatButtonGroupProps",
      rows: [{ name: "(default)", type: "slot", required: true, description: "FloatButton 列表；纵向堆叠固定角落，组内按钮转 static" }],
    },
  ],
};

const banner: DocEntry = {
  id: "banner",
  title: "Banner",
  subtitle: "横幅",
  description: "页面顶部全宽通知条：16px 四态状态图标 + 文案 + 操作插槽；closable 关闭偏好可用 storageKey 持久化。",
  demos: [
    {
      title: "四态与关闭",
      description: "文案走默认插槽，操作区走 #action 插槽（Vue 版差异）。",
      code: `<Banner closable storage-key="doc-maintenance">
  馆藏系统将于本周日 02:00–04:00 停机维护。
</Banner>
<Banner variant="success">
  新增三卷宋画高清影像已上线。
  <template #action><Link href="#">查看公告</Link></template>
</Banner>
<Banner variant="danger" urgent>
  网络异常，部分影像暂时无法加载。
</Banner>`,
      render: () =>
        h("div", { style: "width: 100%; display: grid; gap: var(--space-sm)" }, [
          h(Banner, { closable: true, storageKey: "doc-maintenance" }, () =>
            "馆藏系统将于本周日 02:00–04:00 停机维护。"
          ),
          h(Banner, { variant: "success" }, {
            default: () => "新增三卷宋画高清影像已上线。",
            action: () => h(Link, { href: "#/components/banner" }, () => "查看公告"),
          }),
          h(Banner, { variant: "danger", urgent: true }, () => "网络异常，部分影像暂时无法加载。"),
        ]),
      block: true,
    },
  ],
  api: [
    {
      section: "BannerProps",
      rows: [
        { name: "variant", type: '"info" | "success" | "warning" | "danger"', default: '"info"', description: "四类状态" },
        { name: "(default)", type: "slot", required: true, description: "文案插槽" },
        { name: "#action", type: "slot", description: "操作插槽（链接或按钮）" },
        { name: "closable", type: "boolean", default: "false", description: "是否可关闭" },
        { name: "@close", type: "() => void", description: "关闭回调" },
        { name: "storageKey", type: "string", description: "传入则关闭偏好持久化到 localStorage（ax-banner-${key}），刷新后不再出现" },
        { name: "urgent", type: "boolean", default: "false", description: "紧急横幅用 role=alert，默认 role=status" },
      ],
    },
  ],
};

export const miscDocs: Record<string, DocEntry> = {
  image,
  carousel,
  "time-picker": timePicker,
  "back-top": backTop,
  "float-button": floatButton,
  banner,
};
