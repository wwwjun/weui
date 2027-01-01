import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Form from "./Form.vue";
import FormGroup from "./FormGroup.vue";

const FieldHost = {
  props: ["label", "id", "error"],
  template: `
    <div class="ax-field">
      <label :for="id">{{ label }}</label>
      <input :id="id" :name="id" :aria-invalid="error ? 'true' : undefined" />
      <p v-if="error" role="alert">{{ error }}</p>
    </div>
  `,
};

const FormHost = {
  components: { Form, FieldHost },
  props: ["validate", "legend", "twoColumns", "fields", "initialErrors"],
  emits: ["submit", "invalidSubmit"],
  data() {
    return { errors: (this as any).initialErrors ?? ({} as Record<string, string>) };
  },
  methods: {
    handleSubmit(values: Record<string, string>) {
      (this as any).$emit("submit", values);
    },
    handleInvalid(errors: Record<string, string>) {
      (this as any).errors = errors;
      (this as any).$emit("invalidSubmit", errors);
    },
  },
  template: `
    <Form :validate="validate" :legend="legend" :two-columns="twoColumns" @submit="handleSubmit" @invalid-submit="handleInvalid">
      <FieldHost v-for="field in fields" :key="field.id" :label="field.label" :id="field.id" :error="errors[field.id]" />
      <button type="submit">提交</button>
    </Form>
  `,
} as any;

describe("Form", () => {
  it("默认单列 + 必填图例；legend=false 可关闭", () => {
    const { unmount } = render(FormHost, {
      props: { fields: [{ label: "题名", id: "title" }] },
    });
    expect(document.querySelector(".ax-form--two-columns")).toBeNull();
    expect(screen.getByText("＊ 为必填项")).toBeInTheDocument();
    unmount();
    render(FormHost, { props: { legend: false, fields: [{ label: "题名", id: "title" }] } });
    expect(screen.queryByText("＊ 为必填项")).toBeNull();
  });

  it("twoColumns 修饰类", () => {
    render(FormHost, { props: { twoColumns: true, fields: [{ label: "题名", id: "title" }] } });
    expect(document.querySelector(".ax-form--two-columns")).not.toBeNull();
  });

  it("提交校验全部：通过回触 submit；未通过回触 invalidSubmit 且不提交", async () => {
    const onSubmit = vi.fn();
    const onInvalidSubmit = vi.fn();
    const validate = (v: Record<string, string>) => {
      const errors: Record<string, string> = {};
      if (!v.title) errors.title = "请填写题名";
      if (!/^\d+$/.test(v.year ?? "")) errors.year = "年份须为数字";
      return errors;
    };
    render(FormHost, {
      props: {
        validate,
        fields: [
          { label: "题名", id: "title" },
          { label: "年份", id: "year" },
        ],
      },
      attrs: { onSubmit, onInvalidSubmit },
    });
    await userEvent.click(screen.getByRole("button", { name: "提交" }));
    expect(onInvalidSubmit).toHaveBeenCalledWith({ title: "请填写题名", year: "年份须为数字" });
    expect(onSubmit).not.toHaveBeenCalled();
    // 错误回显（提交后逐个回触）
    const alerts = screen.getAllByRole("alert");
    expect(alerts[0]).toHaveTextContent("请填写题名");
    expect(alerts[1]).toHaveTextContent("年份须为数字");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("校验未通过时滚动并聚焦首个错误控件", async () => {
    const scrollIntoView = vi.fn();
    render(FormHost, {
      props: {
        validate: () => ({ title: "必填" }),
        initialErrors: { title: "必填" },
        fields: [{ label: "题名", id: "title" }],
      },
    });
    const invalid = screen.getByLabelText("题名");
    (invalid as any).scrollIntoView = scrollIntoView;
    await userEvent.click(screen.getByRole("button", { name: "提交" }));
    expect(scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(invalid);
  });

  it("校验通过后提交全量值", async () => {
    const onSubmit = vi.fn();
    const validate = (v: Record<string, string>) => (v.title ? {} : { title: "请填写题名" });
    render(FormHost, {
      props: { validate, fields: [{ label: "题名", id: "title" }] },
      attrs: { onSubmit },
    });
    await userEvent.type(screen.getByLabelText("题名"), "溪山行旅");
    await userEvent.click(screen.getByRole("button", { name: "提交" }));
    expect(onSubmit).toHaveBeenCalledWith({ title: "溪山行旅" });
  });
});

describe("FormGroup", () => {
  it("分组标题与结构", () => {
    const GroupHost = {
      components: { FormGroup },
      template: `<FormGroup title="画卷信息">内容区</FormGroup>`,
    };
    render(GroupHost);
    const group = document.querySelector(".ax-form__group")!;
    expect(group.querySelector(".ax-form__group-title")).toHaveTextContent("画卷信息");
    expect(group).toHaveTextContent("内容区");
  });
});
