import { h, ref, defineComponent } from "vue";
import type { DocEntry } from "../types";
import {
  Segmented, Rate, Slider, InputNumber, Search, AutoComplete,
  Upload, Form, FormGroup, Input, Button, Paragraph,
} from "../../src/index";

const FormDemo = defineComponent({
  name: "FormDemo",
  setup() {
    const note = ref("");
    return () =>
      h("div", { style: "width: 100%; max-width: 420px" }, [
        h(Form, {
          validate: (v: Record<string, string>): Record<string, string> =>
            v.title ? {} : { title: "请填写题名" },
          onSubmit: () => (note.value = "提交成功"),
          onInvalidSubmit: () => (note.value = "校验未通过"),
        }, {
          default: () => [
            h(FormGroup, { title: "画卷登记" }, () => [
              h(Input, { label: "题名", id: "doc-title", name: "title", required: true }),
              h(InputNumber, { label: "年代", id: "doc-year", name: "year" }),
            ]),
            h(Button, { variant: "primary", type: "submit" }, () => "提交"),
          ],
        }),
        note.value ? h("p", { class: "ax-text-xs ax-text-secondary" }, note.value) : null,
      ]);
  },
});

const segmented: DocEntry = {
  id: "segmented",
  title: "Segmented",
  subtitle: "分段控制",
  description: "2–5 项同宽的分段切换：1px 边容器、选中 action 填充 + on-action 文字、roving 键漫游。",
  demos: [
    {
      title: "基本用法",
      description: "超过 5 项请改用 Select。",
      code: `<Segmented
  v-model:value="view"
  aria-label="视图"
  :options="[
    { value: 'all', label: '全部' },
    { value: 'draft', label: '草稿' },
    { value: 'bin', label: '回收站' },
  ]"
/>`,
      render: () =>
        h(Segmented, {
          "aria-label": "视图",
          options: [
            { value: "all", label: "全部" },
            { value: "draft", label: "草稿" },
            { value: "bin", label: "回收站" },
          ],
        }),
    },
  ],
  api: [
    {
      section: "SegmentedProps",
      rows: [
        { name: "options", type: "SegmentedOption[]", required: true, description: "2–5 项；超出改用 Select" },
        { name: "v-model:value", type: "string", description: "受控 / 非受控选中值（缺省取第一项）" },
        { name: "defaultValue", type: "string", description: "非受控初始值" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
        { name: "@change", type: "(value, prev) => void", description: "变化回调（双参数）" },
      ],
    },
    {
      section: "SegmentedOption",
      rows: [
        { name: "value", type: "string", required: true, description: "选项值" },
        { name: "label", type: "string", required: true, description: "选项文字（Vue 版为 string）" },
        { name: "disabled", type: "boolean", description: "禁用选项" },
      ],
    },
  ],
};

const rate: DocEntry = {
  id: "rate",
  title: "Rate",
  subtitle: "评分",
  description: "5 个线描图形 + 文字结果；←/→ 调整；悬停预览；自定义文字渲染。",
  demos: [
    {
      title: "基本用法",
      code: `<Rate v-model:value="score" aria-label="评分" />
<Rate default-value="{4}" aria-label="评分" read-only />`,
      render: () =>
        h("div", { class: "ax-flex ax-flex-col ax-gap-3" }, [
          h(Rate, { defaultValue: 4, "aria-label": "评分" }),
          h(Rate, { defaultValue: 4, "aria-label": "评分", readOnly: true }),
        ]),
    },
  ],
  api: [
    {
      section: "RateProps",
      rows: [
        { name: "v-model:value", type: "number", description: "受控 / 非受控当前值（整星）" },
        { name: "defaultValue", type: "number", default: "0", description: "非受控初始评分" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
        { name: "renderText", type: "(value, max) => string", description: "自定义文字结果渲染；默认「4.0 / 5」等宽（Vue 版返回 string）" },
        { name: "max", type: "number", default: "5", description: "星数" },
        { name: "readOnly", type: "boolean", default: "false", description: "只读展示" },
        { name: "@change", type: "(value, prev) => void", description: "变化回调（双参数）" },
      ],
    },
  ],
};

const slider: DocEntry = {
  id: "slider",
  title: "Slider",
  subtitle: "滑动输入条",
  description: "44px 命中区、2px 轨道、16px 滑钮、48px 等宽当前值；分档刻度；Home/End 与方向键。",
  demos: [
    {
      title: "带刻度",
      code: `<Slider v-model:value="opacity" :marks="[0, 50, 100]" aria-label="透明度" />`,
      render: () =>
        h(
          "div",
          { style: "width: 280px" },
          h(Slider, { defaultValue: 50, marks: [0, 50, 100], "aria-label": "透明度" })
        ),
      block: true,
    },
  ],
  api: [
    {
      section: "SliderProps",
      rows: [
        { name: "v-model:value", type: "number", description: "受控 / 非受控当前值" },
        { name: "defaultValue", type: "number", default: "min", description: "非受控初始值" },
        { name: "min / max", type: "number", default: "0 / 100", description: "范围" },
        { name: "step", type: "number", default: "1", description: "步长；点击轨道跳转时吸附最近步长" },
        { name: "marks", type: "number[]", description: "分档刻度：轨道下 12px 刻度，首尾对齐端点" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
        { name: "@change", type: "(value, prev) => void", description: "变化回调（双参数）" },
      ],
    },
  ],
};

const inputNumber: DocEntry = {
  id: "input-number",
  title: "InputNumber",
  subtitle: "数字输入",
  description: "步进按钮：到达边界时禁用；支持精度 / 步长。",
  demos: [
    {
      title: "基本用法",
      code: `<InputNumber v-model:value="count" label="件数" :min="1" :max="9" />`,
      render: () =>
        h(
          "div",
          { style: "max-width: 220px" },
          h(InputNumber, { defaultValue: 1, label: "件数", min: 1, max: 9 })
        ),
    },
  ],
  api: [
    {
      section: "InputNumberProps",
      rows: [
        { name: "v-model:value", type: "number", description: "受控 / 非受控数值" },
        { name: "defaultValue", type: "number", description: "非受控初始值" },
        { name: "@change", type: "(value: number | undefined) => void", description: "变化回调；清空输入时值为 undefined" },
        { name: "step", type: "number", default: "1", description: "步长；↑/↓ 键同样生效" },
        { name: "precision", type: "number", default: "0", description: "精度（小数位数）" },
        { name: "min / max", type: "number", description: "最小 / 最大值（到达边界时对应步进按钮禁用）" },
        { name: "label / error / helperText", type: "string", description: "标签 / 错误 / 帮助文字（Vue 版为 string），与 Input 同一套约定" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
      ],
    },
  ],
};

const search: DocEntry = {
  id: "search",
  title: "Search",
  subtitle: "搜索框",
  description: "放大镜 + 清除；300ms 防抖（Enter 立即触发）；空结果行内提示。",
  demos: [
    {
      title: "基本用法",
      code: `<Search :on-search="(v) => doSearch(v)" placeholder="检索画卷" />
<Search variant="contained" placeholder="方框形态" />`,
      render: () =>
        h("div", { class: "ax-flex ax-flex-col ax-gap-3" }, [
          h(Search, { placeholder: "检索画卷", onSearch: () => undefined }),
          h(Search, { variant: "contained", placeholder: "方框形态" }),
        ]),
    },
  ],
  api: [
    {
      section: "SearchProps",
      rows: [
        { name: "v-model:value", type: "string", description: "受控 / 非受控输入值" },
        { name: "onSearch", type: "(value: string) => void", description: "防抖搜索回调（Vue 版为函数 prop 而非事件）：Enter 立即触发；输入变化按 debounce 延迟触发" },
        { name: "@change", type: "(value: string) => void", description: "输入变化回调" },
        { name: "debounce", type: "number", default: "300", description: "防抖毫秒；传 0 关闭防抖" },
        { name: "variant", type: '"underline" | "contained"', default: '"underline"', description: "下划线（表单）/ 方框（工具条）" },
        { name: "placeholder", type: "string", description: "占位文字" },
        { name: "emptyText", type: "string", description: "空结果行内提示：输入非空且提供本属性时显示（Vue 版为 string）" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
      ],
    },
  ],
};

const autocomplete: DocEntry = {
  id: "autocomplete",
  title: "AutoComplete",
  subtitle: "自动完成",
  description: "输入联想：匹配段 500 字重；上下键 + Enter 回填；禁用项跳过。",
  demos: [
    {
      title: "基本用法",
      code: `<AutoComplete
  v-model:value="query"
  :options="[
    { value: '山水画' }, { value: '花鸟册' }, { value: '人物卷' },
  ]"
  placeholder="输入建议…"
/>`,
      render: () =>
        h(AutoComplete, {
          options: [{ value: "山水画" }, { value: "花鸟册" }, { value: "人物卷" }, { value: "墨竹" }],
          placeholder: "输入建议…",
        }),
    },
  ],
  api: [
    {
      section: "AutoCompleteProps",
      rows: [
        { name: "options", type: "AutoCompleteOption[]", required: true, description: "建议数据" },
        { name: "v-model:value", type: "string", description: "受控 / 非受控输入值（含建议选中回填）" },
        { name: "defaultValue", type: "string", default: "''", description: "非受控初始输入值" },
        { name: "@change", type: "(value: string) => void", description: "输入变化（含建议选中回填）" },
        { name: "@select", type: "(value: string) => void", description: "选中某条建议" },
        { name: "placeholder", type: "string", description: "占位文字" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
      ],
    },
    {
      section: "AutoCompleteOption",
      rows: [
        { name: "value", type: "string", required: true, description: "建议值（参与匹配）" },
        { name: "label", type: "string", description: "展示内容，缺省用 value（Vue 版为 string）" },
        { name: "disabled", type: "boolean", description: "禁用建议" },
      ],
    },
  ],
};

const upload: DocEntry = {
  id: "upload",
  title: "Upload",
  subtitle: "上传",
  description: "拖拽区 1px 虚线 + 文件清单：成功 / 失败状态与重试。",
  demos: [
    {
      title: "基本用法",
      code: `<Upload hint="或拖拽文件到此处" multiple @pick="(files) => doUpload(files)" />`,
      render: () => h(Upload, { hint: "或拖拽文件到此处", multiple: true, onPick: () => undefined }),
      block: true,
    },
  ],
  api: [
    {
      section: "UploadProps",
      rows: [
        { name: "v-model:fileList", type: "UploadFileItem[]", description: "文件清单受控 / 非受控" },
        { name: "defaultFileList", type: "UploadFileItem[]", default: "[]", description: "非受控初始文件清单" },
        { name: "@fileListChange", type: "(list) => void", description: "清单变化回调" },
        { name: "@pick", type: "(files: File[]) => void", description: "选择或拖入文件" },
        { name: "@retry", type: "(item) => void", description: "点击某失败项的「重试」" },
        { name: "hint", type: "string", description: "提示文案（拖拽区内，Vue 版为 string）" },
        { name: "buttonText", type: "string", default: "'选择文件'", description: "按钮文案" },
        { name: "accept", type: "string", description: "接受文件类型（原生属性）" },
        { name: "multiple", type: "boolean", default: "false", description: "多选" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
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
};

const form: DocEntry = {
  id: "form",
  title: "Form",
  subtitle: "表单",
  description: "单列优先，twoColumns 后 ≥768px 转两列；提交全量校验 + 滚动聚焦首个错误；FormGroup 分组（字段间距 20 / 组间 32）。",
  demos: [
    {
      title: "校验提交",
      description: "validate 返回以控件 id/name 为键的错误表；未通过时自动滚动并聚焦首个错误控件。",
      code: `<Form
  :validate="(v) => (v.title ? {} : { title: '请填写题名' })"
  @submit="doSubmit"
>
  <FormGroup title="画卷登记">
    <Input label="题名" id="doc-title" name="title" required />
    <InputNumber label="年代" id="doc-year" name="year" />
  </FormGroup>
  <Button variant="primary" type="submit">提交</Button>
</Form>`,
      render: () => h(FormDemo),
      block: true,
    },
  ],
  api: [
    {
      section: "FormProps",
      rows: [
        { name: "validate", type: "(values: Record<string, string>) => Record<string, string>", description: "提交时全量校验：返回以控件 id/name 为键的错误表，空对象表示通过" },
        { name: "@submit", type: "(values) => void", description: "校验通过后的提交" },
        { name: "@invalidSubmit", type: "(errors) => void", description: "校验未通过：带错误表回触，随后滚动并聚焦首个错误控件" },
        { name: "twoColumns", type: "boolean", default: "false", description: "≥768px 起两列排布（默认单列）" },
        { name: "legend", type: "string | false", default: "'＊ 为必填项'", description: "必填图例；传 false 关闭（Vue 版为 string）" },
      ],
    },
    {
      section: "FormGroup",
      rows: [{ name: "title", type: "string", description: "分组标题（Vue 版为 string）；字段间距 20、组间距 32" }],
    },
  ],
};

const field: DocEntry = {
  id: "field",
  title: "Field",
  subtitle: "表单字段描述",
  description: "为任意控件补齐 label / 错误 / 帮助 / 计数的无障碍关联，ids 由 useFieldA11y 生成。",
  demos: [
    {
      title: "说明",
      description: "一般场景直接使用带 label 的 Input / Textarea；Field 供自定义控件接入同一套 a11y 关联。Vue 版的 label / error / helperText 均为插槽。",
      code: `<!-- ids 由库内 useFieldA11y 生成，保证 aria-describedby 指向一致 -->
<Field :html-for="myInputId" required :ids="ids">
  <template #label>题名</template>
  <input :id="myInputId" />
  <template #error>请填写题名</template>
  <template #helperText>不超过 20 字</template>
</Field>`,
      render: () =>
        h(
          Paragraph,
          { size: "sm" },
          () => "Field 通常在封装自定义控件时使用；日常表单直接使用 Input / Textarea / InputNumber 的内置字段关联。"
        ),
    },
  ],
  api: [
    {
      section: "FieldProps",
      rows: [
        { name: "htmlFor", type: "string", required: true, description: "关联控件的 id" },
        { name: "required", type: "boolean", default: "false", description: "必填：标签前置 danger 星号" },
        { name: "count", type: "{ value: number; max: number }", description: "计数：超限时计数转 danger 并加入 aria-describedby" },
        { name: "ids", type: "FieldIds", required: true, description: "由 useFieldA11y 生成，保证文案节点与控件的 aria-describedby 指向一致" },
        { name: "#label", type: "slot", description: "字段标签插槽（Vue 版非 prop）" },
        { name: "#error", type: "slot", description: "错误文案插槽：有内容即错误态，danger 色并由控件 aria-describedby 指向" },
        { name: "#helperText", type: "slot", description: "帮助文字插槽（与 #error 同行二选一展示）" },
        { name: "(default)", type: "slot", description: "关联的控件本体" },
      ],
    },
  ],
};

export const formDocs: Record<string, DocEntry> = {
  segmented,
  rate,
  slider,
  "input-number": inputNumber,
  search,
  autocomplete,
  upload,
  form,
  field,
};
