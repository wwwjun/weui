import type { DocEntry } from "../types";
import IconDemos from "../demos/icon.svelte";
import ButtonDemos from "../demos/button.svelte";
import LinkDemos from "../demos/link.svelte";
import SpinnerDemos from "../demos/spinner.svelte";
import InputDemos from "../demos/input.svelte";
import TextareaDemos from "../demos/textarea.svelte";
import CheckDemos from "../demos/check.svelte";
import SwitchDemos from "../demos/switch.svelte";
import TagDemos from "../demos/tag.svelte";
import DividerDemos from "../demos/divider.svelte";
import TypographyDemos from "../demos/typography.svelte";

export const basicDocs: Record<string, DocEntry> = {
  icon: {
    id: "icon",
    title: "Icon",
    subtitle: "图标",
    description: "42 个 24 网格、1px 线描图标，配合宋代美学的克制取值。",
    demos: IconDemos,
    api: [
      {
        section: "IconProps",
        rows: [
          { name: "name", type: "IconName", required: true, description: "图标名，共 42 个（见上方演示）" },
          { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "sm 16 / md 20 / lg 24" },
          { name: "aria-label", type: "string", description: "提供后组件成为 role=img 并朗读；默认 aria-hidden，仅作装饰" },
        ],
      },
    ],
  },
  button: {
    id: "button",
    title: "Button",
    subtitle: "按钮",
    description: "主 / 次 / 文字 / 危险四种变体，三档尺寸，支持加载态与图标。",
    demos: ButtonDemos,
    api: [
      {
        section: "ButtonProps",
        rows: [
          { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger"', default: '"secondary"', description: "主 / 次 / 文字 / 危险" },
          { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "sm 32 / md 40 / lg 48" },
          { name: "type", type: '"button" | "submit" | "reset"', default: '"button"', description: "默认 button，避免在表单里误触发提交" },
          { name: "dashed", type: "boolean", default: "false", description: "虚线边框，用于「添加」类轻操作" },
          { name: "block", type: "boolean", default: "false", description: "整行按钮，仅用于表单提交与空状态引导" },
          { name: "loading", type: "boolean", default: "false", description: "加载态：保留原宽、aria-busy、不响应点击" },
          { name: "loadingLabel", type: "string", description: "加载态提供给屏幕阅读器的文案" },
          { name: "icon", type: "Snippet", description: "前置图标（snippet）" },
          { name: "iconAfter", type: "Snippet", description: "后置图标（snippet）" },
          { name: "disabled", type: "boolean", description: "禁用（原生属性）" },
          { name: "onclick", type: "(event: MouseEvent) => void", description: "点击回调（原生属性）" },
        ],
      },
    ],
  },
  link: {
    id: "link",
    title: "Link",
    subtitle: "链接",
    description: "正文内下划线形态与独立链接两种形态；外部链接自动补全安全属性。",
    demos: LinkDemos,
    api: [
      {
        section: "LinkProps",
        rows: [
          { name: "standalone", type: "boolean", default: "false", description: "独立链接：1px 底线 + 行尾箭头；默认为正文内下划线形态" },
          { name: "external", type: "boolean", default: "false", description: "外部链接：自动补 target=_blank 与 rel=noopener noreferrer" },
          { name: "href", type: "string", required: true, description: "链接目标（原生属性）" },
        ],
      },
    ],
  },
  spinner: {
    id: "spinner",
    title: "Spinner",
    subtitle: "加载指示",
    description: "轻量加载指示器；提供 label 后成为 role=status 并播报。",
    demos: SpinnerDemos,
    api: [
      {
        section: "SpinnerProps",
        rows: [
          { name: "size", type: '"sm" | "md"', default: '"md"', description: "sm 16（按钮内）/ md 32（独立）" },
          { name: "label", type: "string", description: "提供后成为 role=status 并播报该文案；不提供时对辅助技术隐藏" },
        ],
      },
    ],
  },
  input: {
    id: "input",
    title: "Input",
    subtitle: "输入框",
    description: "下划线（表单）与方框（工具条）两种形态，标签、帮助文字、错误态与计数一体化。",
    demos: InputDemos,
    api: [
      {
        section: "InputProps",
        rows: [
          { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "控件高度三档" },
          { name: "variant", type: '"underline" | "contained"', default: '"underline"', description: "下划线（表单）/ 方框（工具条）" },
          { name: "label", type: "string | Snippet", description: "标签在上，与输入框 label[for] 关联" },
          { name: "required", type: "boolean", default: "false", description: "必填：标签前置 danger 星号" },
          { name: "error", type: "string | Snippet", description: "有值即错误态：danger 边 + 12px 文案，aria-describedby 指向文案" },
          { name: "helperText", type: "string | Snippet", description: "帮助文字" },
          { name: "showCount", type: "boolean", default: "false", description: "显示计数「已输入 / maxLength」，超限转 danger" },
          { name: "prefix", type: "Snippet", description: "前置 16/20/24px 线描图标" },
          { name: "suffix", type: "Snippet", description: "后置内容" },
          { name: "value / defaultValue", type: "string | number", description: "受控与非受控；受控时配合 oninput 回写" },
          { name: "oninput / onchange / onkeydown", type: "(event) => void", description: "原生事件回调；注意 Svelte 的 onchange 是 blur 才触发的 change 事件，逐键输入用 oninput" },
          { name: "disabled", type: "boolean", description: "禁用（原生属性）" },
        ],
      },
    ],
  },
  textarea: {
    id: "textarea",
    title: "Textarea",
    subtitle: "文本域",
    description: "多行输入，标签 / 错误 / 计数与 Input 同一套约定。",
    demos: TextareaDemos,
    api: [
      {
        section: "TextareaProps",
        rows: [
          { name: "label", type: "string | Snippet", description: "标签在上，与输入框 label[for] 关联" },
          { name: "required", type: "boolean", default: "false", description: "必填：标签前置 danger 星号" },
          { name: "error", type: "string | Snippet", description: "有值即错误态：danger 边 + 12px 文案" },
          { name: "helperText", type: "string | Snippet", description: "帮助文字" },
          { name: "showCount", type: "boolean", default: "false", description: "显示计数，超限转 danger 并进入错误态" },
        ],
      },
    ],
  },
  check: {
    id: "check",
    title: "Check",
    subtitle: "选择（Checkbox / Radio）",
    description: "Checkbox 与 Radio 用 CheckGroup 组织，组提供可访问名称与排布方向。",
    demos: CheckDemos,
    api: [
      {
        section: "CheckGroupProps",
        rows: [
          { name: "label", type: "string | Snippet", description: "组的可访问名称" },
          { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "横排（间距 20）或竖排" },
          { name: "children", type: "Snippet", required: true, description: "Checkbox / Radio 列表" },
        ],
      },
      {
        section: "CheckboxProps",
        rows: [
          { name: "children", type: "Snippet", description: "作为可见标签的文字；不提供时必须给 aria-label" },
          { name: "indeterminate", type: "boolean", default: "false", description: "半选：只对 checkbox 有意义（读作 mixed）" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "checked / defaultChecked / onchange", type: "原生属性", description: "受控与非受控" },
        ],
      },
      {
        section: "RadioProps",
        rows: [
          { name: "—", type: "CheckboxProps 去掉 indeterminate", description: "其余属性与 Checkbox 一致；同组用 name 归一" },
        ],
      },
    ],
  },
  switch: {
    id: "switch",
    title: "Switch",
    subtitle: "开关",
    description: "开 / 关二态开关；规范要求必须有可见标签；轨道内文字宽度自适应较长一侧。",
    demos: SwitchDemos,
    api: [
      {
        section: "SwitchProps",
        rows: [
          { name: "children", type: "Snippet", required: true, description: "可见的标签文字（规范要求开关必须有可见标签）" },
          { name: "onText", type: "string", description: "轨道内「开」的文字；轨道宽度自适应较长一侧文字" },
          { name: "offText", type: "string", description: "轨道内「关」的文字；与 onText 成对使用" },
          { name: "checked / defaultChecked / onchange", type: "原生属性", description: "受控与非受控；onchange 形参为原生 change 事件，读 event.currentTarget.checked" },
          { name: "disabled", type: "boolean", description: "禁用" },
        ],
      },
    ],
  },
  tag: {
    id: "tag",
    title: "Tag",
    subtitle: "标签",
    description: "描边 / 弱化 / 实心三种变体，支持计数、关闭与可勾选筛选。",
    demos: TagDemos,
    api: [
      {
        section: "TagProps",
        rows: [
          { name: "variant", type: '"outline" | "soft" | "solid"', default: '"outline"', description: "描边（默认）/ 弱化 / 实心（仅状态强调）；同屏最多两种" },
          { name: "count", type: "number", description: "带总数：名称后接等宽数字；计数为 0 时整个标签不渲染" },
          { name: "closable", type: "boolean", default: "false", description: "可关闭：渲染带 aria-label 的关闭按钮" },
          { name: "onclose", type: "(event: MouseEvent) => void", description: "关闭回调（小写 onclose；组件不移除标签，由业务决定）" },
          { name: "closeLabel", type: "string", description: "关闭按钮的可访问名称，默认「移除标签」" },
          { name: "selectable", type: "boolean", default: "false", description: "可勾选：用于筛选多选，渲染为 aria-pressed 的按钮" },
          { name: "pressed", type: "boolean", description: "勾选状态（受控）" },
          { name: "defaultPressed", type: "boolean", description: "勾选初始状态（非受控）" },
          { name: "onPressedChange", type: "(pressed, event) => void", description: "勾选变化回调" },
          { name: "disabled", type: "boolean", description: "禁用" },
        ],
      },
    ],
  },
  divider: {
    id: "divider",
    title: "Divider",
    subtitle: "分割线",
    description: "水平 / 竖直、实线 / 虚线，可在中线上放一段说明文字。",
    demos: DividerDemos,
    api: [
      {
        section: "DividerProps",
        rows: [
          { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "水平（默认）或竖直；竖直随容器拉伸" },
          { name: "dashed", type: "boolean", default: "false", description: "虚线，仅用于次要分节" },
          { name: "children", type: "Snippet", description: "分隔线上的文字，12px" },
        ],
      },
    ],
  },
  typography: {
    id: "typography",
    title: "Typography",
    subtitle: "排版",
    description: "Title / Text / Paragraph / Code / Mark / CopyButton 六个导出：宋体标题、六档字号、语义色、行内代码与复制按钮。",
    demos: TypographyDemos,
    api: [
      {
        section: "TitleProps",
        rows: [
          { name: "level", type: "1 | 2 | 3 | 4", default: "—", description: "1–4 级标题，字号随级递减" },
          { name: "ellipsis", type: "boolean", default: "false", description: "单行截断省略号" },
        ],
      },
      {
        section: "TextProps",
        rows: [
          { name: "size", type: '"xs" | "sm" | "md"', default: '"md"', description: "xs 12 / sm 14 / md 16" },
          { name: "type", type: '"default" | "muted" | "warning" | "danger" | "success"', default: '"default"', description: "语义色：与文字说明并用，不单独承载状态" },
          { name: "strong / underline / delete / mark / code", type: "boolean", default: "false", description: "文字修饰；mark 为 action 色 + 1px 底线" },
          { name: "ellipsis", type: "boolean", default: "false", description: "单行截断省略号" },
          { name: "copyable", type: "boolean | { text?: string }", default: "false", description: "显示复制按钮；可传 { text } 指定被复制内容" },
        ],
      },
      {
        section: "ParagraphProps",
        rows: [
          { name: "size", type: '"xs" | "sm" | "md"', default: '"sm"', description: "段落默认 sm（正文 14）" },
          { name: "ellipsis", type: "boolean", default: "false", description: "单行截断（段落默认换行不截断）" },
          { name: "copyable", type: "boolean | { text?: string }", description: "显示复制按钮" },
        ],
      },
      {
        section: "Code / Mark / CopyButton",
        rows: [
          { name: "Code / Mark", type: "{ children, class? }", description: "行内代码与标记文字" },
          { name: "CopyButton", type: "{ text: string }", description: "独立复制按钮：写剪贴板 + 2 秒「已复制」反馈" },
        ],
      },
    ],
  },
};
