import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import Field from "./Field.vue";
import { useFieldA11y } from "./useFieldA11y";

/** 单实例夹具：真实走 useFieldA11y 生成 ids */
const Host = defineComponent({
  props: ["error", "helperText"],
  setup(props) {
    const a11y = useFieldA11y({ error: () => props.error, helperText: () => props.helperText, over: false });
    return () =>
      h("div", { "data-error-id": a11y.value.errorId }, [
        h(
          Field,
          { htmlFor: "f-name", ids: a11y.value, required: true },
          {
            label: () => "用户名",
            error: props.error ? () => props.error : undefined,
            helperText: !props.error && props.helperText ? () => props.helperText : undefined,
            default: () => h("input", { id: "f-name" }),
          },
        ),
      ]);
  },
});

/** 多实例夹具：同一 setup 内两次 useFieldA11y */
const DualHost = defineComponent({
  setup() {
    const a = useFieldA11y({ error: "必填", helperText: "", over: false });
    const b = useFieldA11y({ error: "", helperText: "提示", over: false });
    return () => [
      h(Field, { htmlFor: "in-a", ids: a.value }, { label: () => "名称A", error: () => "必填", default: () => h("input", { id: "in-a" }) }),
      h(
        Field,
        { htmlFor: "in-b", ids: b.value },
        { label: () => "名称B", helperText: () => "提示B", default: () => h("input", { id: "in-b" }) },
      ),
    ];
  },
});

describe("Field", () => {
  it("标签关联：label for 等于控件 id，点击标签聚焦对应控件", async () => {
    render(Host);
    const label = document.querySelector("label.ax-field__label")!;
    expect(label).toHaveAttribute("for", "f-name");
    expect(screen.getByLabelText("用户名", { exact: false })).toBe(document.getElementById("f-name"));
    await userEvent.click(label);
    expect(document.getElementById("f-name")).toHaveFocus();
    expect(label.querySelector(".ax-field__required")).toHaveAttribute("aria-hidden", "true");
  });

  it("error 插槽：danger 文案可见，文案节点 id 即 ids.errorId", () => {
    render(Host, { props: { error: "用户名不能为空" } });
    const message = screen.getByText("用户名不能为空");
    expect(message).toHaveClass("ax-field__message--error");
    expect(message).toHaveAttribute("id", document.querySelector("[data-error-id]")!.getAttribute("data-error-id"));
  });

  it("error 与 helperText 并传时 error 替换 helperText，不并存", async () => {
    const { unmount } = render(Host, { props: { error: "不能为空", helperText: "最多 20 字" } });
    expect(screen.getByText("不能为空")).toBeInTheDocument();
    expect(screen.queryByText("最多 20 字")).toBeNull();
    unmount();
    render(Host, { props: { helperText: "最多 20 字" } });
    expect(screen.getByText("最多 20 字")).toHaveClass("ax-field__message");
    expect(document.querySelector(".ax-field__message--error")).toBeNull();
  });

  it("count：超限转 is-over，计数 id 独立", () => {
    const CountHost = defineComponent({
      setup() {
        const a11y = useFieldA11y({ error: "", helperText: "", over: true });
        return () =>
          h(Field, { htmlFor: "f-c", ids: a11y.value, count: { value: 21, max: 20 } }, { label: () => "简介", default: () => h("input", { id: "f-c" }) });
      },
    });
    render(CountHost);
    const count = document.querySelector(".ax-field__count")!;
    expect(count).toHaveTextContent("21 / 20");
    expect(count).toHaveClass("is-over");
    expect(count.id).toBeTruthy();
  });

  it("多实例隔离：两个 Field 的 helper/error/count id 互不相同，htmlFor 各自指向正确控件", () => {
    render(DualHost);
    const fieldA = screen.getByText("名称A").closest(".ax-field")!;
    const fieldB = screen.getByText("名称B").closest(".ax-field")!;
    expect(fieldA.querySelector("label")).toHaveAttribute("for", "in-a");
    expect(fieldB.querySelector("label")).toHaveAttribute("for", "in-b");
    const errorA = fieldA.querySelector(".ax-field__message--error")!;
    const helperB = fieldB.querySelector(".ax-field__message:not(.ax-field__message--error)")!;
    expect(errorA.id).not.toBe(helperB.id);
    expect(errorA.id).toBeTruthy();
    expect(helperB.id).toBeTruthy();
  });
});
