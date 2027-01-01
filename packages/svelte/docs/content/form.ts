import type { DocEntry } from "../types";
import SegmentedDemos from "../demos/segmented.svelte";
import RateDemos from "../demos/rate.svelte";
import SliderDemos from "../demos/slider.svelte";
import InputNumberDemos from "../demos/input-number.svelte";
import SearchDemos from "../demos/search.svelte";
import AutoCompleteDemos from "../demos/autocomplete.svelte";
import UploadDemos from "../demos/upload.svelte";
import FormDemos from "../demos/form.svelte";
import FieldDemos from "../demos/field.svelte";

export const formDocs: Record<string, DocEntry> = {
  segmented: {
    id: "segmented",
    title: "Segmented",
    subtitle: "分段控制",
    description: "2–5 项同宽的分段切换：1px 边容器、选中 action 填充 + on-action 文字、roving 键漫游。",
    demos: SegmentedDemos,
    api: [
      {
        section: "SegmentedProps",
        rows: [
          { name: "options", type: "SegmentedOption[]", required: true, description: "2–5 项；超出改用 Select" },
          { name: "value / defaultValue", type: "string", description: "受控 / 非受控选中值" },
          { name: "onChange", type: "(value, prev) => void", description: "变化回调（双参数）" },
          { name: "ariaLabel", type: "string", description: "可访问名称" },
        ],
      },
      {
        section: "SegmentedOption",
        rows: [
          { name: "value", type: "string", required: true, description: "选项值" },
          { name: "label", type: "string | Snippet", required: true, description: "选项文字" },
          { name: "disabled", type: "boolean", description: "禁用选项" },
        ],
      },
    ],
  },
  rate: {
    id: "rate",
    title: "Rate",
    subtitle: "评分",
    description: "5 个线描图形 + 文字结果；←/→ 调整；悬停预览；自定义文字渲染。",
    demos: RateDemos,
    api: [
      {
        section: "RateProps",
        rows: [
          { name: "value / defaultValue", type: "number", description: "受控 / 非受控当前值（整星）" },
          { name: "onChange", type: "(value, prev) => void", description: "变化回调（双参数）" },
          { name: "ariaLabel", type: "string", description: "可访问名称" },
          { name: "renderText", type: "(value, max) => string", description: "自定义文字结果渲染；默认「4.0 / 5」等宽" },
          { name: "max", type: "number", default: "5", description: "星数" },
          { name: "readOnly", type: "boolean", default: "false", description: "只读展示" },
        ],
      },
    ],
  },
  slider: {
    id: "slider",
    title: "Slider",
    subtitle: "滑动输入条",
    description: "44px 命中区、2px 轨道、16px 滑钮、48px 等宽当前值；分档刻度；Home/End 与方向键。",
    demos: SliderDemos,
    api: [
      {
        section: "SliderProps",
        rows: [
          { name: "value / defaultValue", type: "number", description: "受控 / 非受控当前值" },
          { name: "onChange", type: "(value: number) => void", description: "变化回调" },
          { name: "min / max", type: "number", default: "0 / 100", description: "范围" },
          { name: "step", type: "number", default: "1", description: "步长" },
          { name: "marks", type: "number[]", description: "分档刻度：轨道下 12px 刻度，首尾对齐端点" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "ariaLabel", type: "string", description: "可访问名称" },
        ],
      },
    ],
  },
  "input-number": {
    id: "input-number",
    title: "InputNumber",
    subtitle: "数字输入",
    description: "步进按钮：到达边界时禁用；支持精度 / 步长。",
    demos: InputNumberDemos,
    api: [
      {
        section: "InputNumberProps",
        rows: [
          { name: "value / defaultValue", type: "number", description: "受控 / 非受控数值" },
          { name: "onChange", type: "(value: number | undefined) => void", description: "变化回调" },
          { name: "step", type: "number", default: "1", description: "步长" },
          { name: "precision", type: "number", default: "0", description: "精度（小数位数）" },
          { name: "min / max", type: "number", description: "最小 / 最大值（到达边界时对应步进按钮禁用）" },
          { name: "label / error / helperText", type: "string | Snippet", description: "标签 / 错误 / 帮助文字，与 Input 同一套约定" },
          { name: "disabled", type: "boolean", description: "禁用" },
        ],
      },
    ],
  },
  search: {
    id: "search",
    title: "Search",
    subtitle: "搜索框",
    description: "放大镜 + 清除；300ms 防抖（Enter 立即触发）；空结果行内提示。",
    demos: SearchDemos,
    api: [
      {
        section: "SearchProps",
        rows: [
          { name: "value / defaultValue", type: "string", description: "受控 / 非受控输入值" },
          { name: "onChange", type: "(value: string) => void", description: "输入变化回调" },
          { name: "onSearch", type: "(value: string) => void", description: "防抖搜索回调（Enter 立即触发；输入变化按 debounce 延迟触发）" },
          { name: "debounce", type: "number", default: "300", description: "防抖毫秒；传 0 关闭防抖" },
          { name: "variant", type: '"underline" | "contained"', default: '"underline"', description: "下划线（表单）/ 方框（工具条）" },
          { name: "placeholder", type: "string", description: "占位文字" },
          { name: "emptyText", type: "string | Snippet", description: "空结果行内提示：输入非空且提供本属性时显示" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "ariaLabel", type: "string", description: "可访问名称" },
        ],
      },
    ],
  },
  autocomplete: {
    id: "autocomplete",
    title: "AutoComplete",
    subtitle: "自动完成",
    description: "输入联想：匹配段 500 字重；上下键 + Enter 回填；禁用项跳过。",
    demos: AutoCompleteDemos,
    api: [
      {
        section: "AutoCompleteProps",
        rows: [
          { name: "options", type: "AutoCompleteOption[]", required: true, description: "建议数据" },
          { name: "value / defaultValue", type: "string", description: "受控 / 非受控输入值" },
          { name: "onChange", type: "(value: string) => void", description: "输入变化（含建议选中回填）" },
          { name: "onSelect", type: "(value: string) => void", description: "选中某条建议" },
          { name: "placeholder", type: "string", description: "占位文字" },
          { name: "disabled", type: "boolean", description: "禁用" },
        ],
      },
      {
        section: "AutoCompleteOption",
        rows: [
          { name: "value", type: "string", required: true, description: "建议值（参与匹配）" },
          { name: "label", type: "string | Snippet", description: "展示内容，缺省用 value" },
          { name: "disabled", type: "boolean", description: "禁用建议" },
        ],
      },
    ],
  },
  upload: {
    id: "upload",
    title: "Upload",
    subtitle: "上传",
    description: "拖拽区 1px 虚线 + 文件清单：成功 / 失败状态与重试。",
    demos: UploadDemos,
    api: [
      {
        section: "UploadProps",
        rows: [
          { name: "hint", type: "string | Snippet", description: "提示文案（拖拽区内）" },
          { name: "buttonText", type: "string", default: '"选择文件"', description: "按钮文案" },
          { name: "accept", type: "string", description: "接受文件类型（原生属性）" },
          { name: "multiple", type: "boolean", default: "false", description: "多选" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "fileList / defaultFileList", type: "UploadFileItem[]", description: "文件清单受控 / 非受控" },
          { name: "onFileListChange", type: "(list) => void", description: "清单变化回调" },
          { name: "onPick", type: "(files: File[]) => void", description: "选择或拖入文件" },
          { name: "onRetry", type: "(item) => void", description: "点击某失败项的「重试」" },
        ],
      },
      {
        section: "UploadFileItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "name", type: "string", required: true, description: "文件名" },
          { name: "status", type: '"uploading" | "success" | "error"', required: true, description: "上传状态" },
          { name: "reason", type: "string", description: "失败原因（status=error 时展示）" },
        ],
      },
    ],
  },
  form: {
    id: "form",
    title: "Form",
    subtitle: "表单",
    description: "单列优先，twoColumns 后 ≥768px 转两列；提交全量校验 + 滚动聚焦首个错误；FormGroup 分组（字段间距 20 / 组间 32）。",
    demos: FormDemos,
    api: [
      {
        section: "FormProps",
        rows: [
          { name: "validate", type: "(values: Record<string, string>) => Record<string, string>", description: "提交时全量校验：返回以控件 id/name 为键的错误表，空对象表示通过" },
          { name: "onSubmit", type: "(values) => void", description: "校验通过后的提交" },
          { name: "onInvalidSubmit", type: "(errors) => void", description: "校验未通过：带错误表回触，随后滚动并聚焦首个错误控件" },
          { name: "twoColumns", type: "boolean", default: "false", description: "≥768px 起两列排布（默认单列）" },
          { name: "legend", type: "string | Snippet | false", default: '"＊ 为必填项"', description: "必填图例；传 false 关闭" },
        ],
      },
      {
        section: "FormGroup",
        rows: [{ name: "title", type: "string | Snippet", description: "分组标题；字段间距 20、组间距 32" }],
      },
    ],
  },
  field: {
    id: "field",
    title: "Field",
    subtitle: "表单字段描述",
    description: "为任意控件补齐 label / 错误 / 帮助 / 计数的无障碍关联，ids 由 useFieldA11y 生成。",
    demos: FieldDemos,
    api: [
      {
        section: "FieldProps",
        rows: [
          { name: "htmlFor", type: "string", required: true, description: "关联控件的 id" },
          { name: "label", type: "string | Snippet", description: "字段标签" },
          { name: "required", type: "boolean", default: "false", description: "必填：标签前置 danger 星号" },
          { name: "error", type: "string | Snippet", description: "有值即错误态：danger 色文案，并由控件 aria-describedby 指向" },
          { name: "helperText", type: "string | Snippet", description: "帮助文字" },
          { name: "count", type: "{ value: number; max: number }", description: "计数：超限时计数转 danger 并加入 aria-describedby" },
          { name: "ids", type: "FieldIds", required: true, description: "由 useFieldA11y 生成，保证文案节点与控件的 aria-describedby 指向一致" },
        ],
      },
    ],
  },
};
