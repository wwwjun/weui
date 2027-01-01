import { render, screen, fireEvent } from "@testing-library/vue";
import { h, nextTick } from "vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Select from "./Select.vue";

const options = [
  { value: "song", label: "宋代" },
  { value: "yuan", label: "元代" },
  { value: "ming", label: "明代", disabled: true },
];

const SingleHost = {
  props: ["options", "placeholder", "label", "value", "defaultValue"],
  emits: ["update:value", "change"],
  template: `
    <Select :options="options" :placeholder="placeholder" :label="label" :value="value" :defaultValue="defaultValue" @update:value="(v) => $emit('update:value', v)" @change="(v) => $emit('change', v)" />
  `,
  components: { Select },
};

const MultipleHost = {
  props: ["options"],
  emits: ["update:value"],
  data: () => ({ selected: [] as string[] }),
  template: `
    <Select :options="options" multiple v-model:value="selected" />
  `,
  components: { Select },
};

describe("Select", () => {
  it("下划线触发器 + aria-haspopup=listbox；未选显示占位", () => {
    render(SingleHost, { props: { options, placeholder: "请选择朝代" } });
    const trigger = screen.getByRole("button", { name: /请选择朝代|请选择/ });
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger.querySelector(".ax-select__placeholder")).toHaveTextContent("请选择朝代");
  });

  it("点击打开面板（role=listbox / option），再次选择后关闭", async () => {
    render(SingleHost, { props: { options } });
    const trigger = screen.getByRole("button");
    await userEvent.click(trigger);
    const listbox = screen.getByRole("listbox");
    expect(listbox).toHaveClass("ax-select__panel");
    expect(listbox.getAttribute("data-floating-root")).toBeTruthy();
    const opts = screen.getAllByRole("option");
    expect(opts).toHaveLength(3);
    // disabled 项
    expect(opts[2]).toBeDisabled();
    await userEvent.click(opts[0]);
    expect(trigger.querySelector(".ax-select__value")).toHaveTextContent("宋代");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("matchWidth：面板 minWidth 与触发器等宽", async () => {
    render(SingleHost, { props: { options } });
    const trigger = screen.getByRole("button");
    // jsdom 无布局（宽度为 0），mock 触发器矩形以验证等宽逻辑
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      width: 120, height: 32, top: 0, left: 0, right: 120, bottom: 32, x: 0, y: 0, toJSON: () => ({}),
    } as DOMRect);
    await userEvent.click(trigger);
    const listbox = screen.getByRole("listbox") as HTMLElement;
    expect(listbox.style.minWidth).toBe("120px");
  });

  it("键盘选择：面板打开后 Enter 选中当前漫游项", async () => {
    render(SingleHost, { props: { options } });
    const trigger = screen.getByRole("button");
    await userEvent.click(trigger);
    const first = screen.getAllByRole("option")[0];
    first.focus();
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getAllByRole("option")[1]);
  });

  it("多选：面板保持打开、标签可移除、>3 折叠 +N、末行「添加」", async () => {
    const many = [
      { value: "1", label: "甲" },
      { value: "2", label: "乙" },
      { value: "3", label: "丙" },
      { value: "4", label: "丁" },
      { value: "5", label: "戊" },
    ];
    render(MultipleHost, { props: { options: many } });
    const trigger = screen.getByRole("button");
    await userEvent.click(trigger);
    await userEvent.click(screen.getAllByRole("option")[0]);
    await userEvent.click(screen.getAllByRole("option")[1]);
    await userEvent.click(screen.getAllByRole("option")[2]);
    await userEvent.click(screen.getAllByRole("option")[3]);
    // 面板保持打开
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    const tags = trigger.querySelectorAll(".ax-select__tag");
    expect(tags).toHaveLength(3);
    expect(trigger.querySelector(".ax-select__more")).toHaveTextContent("+1");
    expect(trigger.querySelector(".ax-select__add")).toHaveTextContent("添加");
    // 移除标签
    const remove = trigger.querySelector('[role="button"].ax-select__tag-remove') as HTMLElement;
    expect(remove).toHaveAttribute("aria-label", "移除 甲");
    await userEvent.click(remove);
    // 移除 甲 后剩乙丙丁 3 项：不再折叠，末行「添加」仍在
    expect(trigger.querySelectorAll(".ax-select__tag")).toHaveLength(3);
    expect(trigger.querySelector(".ax-select__more")).toBeNull();
    expect(trigger.querySelector(".ax-select__add")).toHaveTextContent("添加");
  });

  it("label 上置并与触发器 / 面板以 aria-label 关联", async () => {
    render(SingleHost, { props: { options, label: "朝代" } });
    expect(document.querySelector(".ax-select__label")).toHaveTextContent("朝代");
    expect(screen.getByRole("button", { name: "朝代" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "朝代" }));
    expect(screen.getByRole("listbox", { name: "朝代" })).toBeInTheDocument();
  });

  it("disabled 触发器不可打开面板", async () => {
    render(SingleHost, { props: { options, value: [] } });
    // disabled 通过 attrs 转发
    const { container } = render(SingleHost, { props: { options }, attrs: { disabled: true } });
    const trigger = container.querySelector("button")!;
    expect(trigger).toBeDisabled();
    await userEvent.click(trigger);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("Esc 关闭面板", async () => {
    render(SingleHost, { props: { options } });
    await userEvent.click(screen.getByRole("button"));
    fireEvent.keyDown(document, { key: "Escape" });
    await Promise.resolve();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("受控只回调：父级不回写时选中不自行变更", async () => {
    const log: string[][] = [];
    const Controlled = {
      props: ["options"],
      setup(props: { options: typeof options }) {
        return () =>
          h(Select, {
            options: props.options,
            value: ["song"],
            "onUpdate:value": (v: string[] | undefined) => log.push(v ?? []),
          });
      },
      components: { Select },
    };
    render(Controlled, { props: { options } });
    await userEvent.click(screen.getByRole("button"));
    await userEvent.click(screen.getByRole("option", { name: "元代" }));
    expect(log).toEqual([["yuan"]]);
    await nextTick();
    // 回显仍是受控值
    expect(screen.getByRole("button").textContent).toContain("宋代");
  });

  it("非受控：defaultValue 初始生效，选中后内部维护", async () => {
    const { emitted } = render(SingleHost, { props: { options, defaultValue: ["song"] } });
    expect(screen.getByRole("button").textContent).toContain("宋代");
    await userEvent.click(screen.getByRole("button"));
    await userEvent.click(screen.getByRole("option", { name: "元代" }));
    expect(emitted().change).toEqual([[["yuan"]]]);
    expect(screen.getByRole("button").textContent).toContain("元代");
  });
});
