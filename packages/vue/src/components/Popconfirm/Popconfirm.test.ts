import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, nextTick } from "vue";
import { describe, expect, it } from "vitest";
import Popconfirm from "./Popconfirm.vue";

/** 模板夹具：trigger 插槽绑定 toggle，事件逐层转发供 emitted 断言 */
const TriggerHost = defineComponent({
  props: ["open", "defaultOpen"],
  emits: ["update:open", "confirm", "cancel"],
  template: `
    <Popconfirm title="确认删除？" :open="open" :defaultOpen="defaultOpen"
      @update:open="(v) => $emit('update:open', v)" @confirm="$emit('confirm')" @cancel="$emit('cancel')">
      <template #trigger="{ toggle }">
        <button type="button" @click="toggle">删除</button>
      </template>
    </Popconfirm>
  `,
  components: { Popconfirm },
});

/** 受控夹具：传 open 但不回写 */
const ControlledHost = defineComponent({
  emits: ["update:open", "confirm"],
  setup(_, { emit }) {
    return () =>
      h(
        Popconfirm,
        {
          title: "确认删除？",
          open: true,
          "onUpdate:open": (v: boolean | undefined) => emit("update:open", v),
          onConfirm: () => emit("confirm"),
        },
        { trigger: ({ toggle }: { toggle: () => void }) => h("button", { type: "button", onClick: toggle }, "删除") },
      );
  },
});

describe("Popconfirm", () => {
  it("role=dialog 面板：标题 + 取消在前确认在后", async () => {
    render(TriggerHost, { props: { defaultOpen: true } });
    const panel = screen.getByRole("dialog");
    expect(panel).toHaveTextContent("确认删除？");
    // 取消在前：initialFocus="first" 使默认焦点落在取消（焦点时序属 _floating 层）
    const actions = panel.querySelector(".ax-popconfirm__actions")!;
    expect(actions.firstElementChild).toHaveTextContent("取消");
    expect(actions.lastElementChild).toHaveTextContent("确认");
  });

  it("确认：confirm 事件 + 非受控时内部关闭", async () => {
    const { emitted } = render(TriggerHost, { props: { defaultOpen: true } });
    await userEvent.click(screen.getByText("确认"));
    expect(emitted().confirm).toHaveLength(1);
    expect(screen.queryByText("确认删除？")).toBeNull();
  });

  it("取消：cancel 事件 + 非受控时内部关闭", async () => {
    const { emitted } = render(TriggerHost, { props: { defaultOpen: true } });
    await userEvent.click(screen.getByText("取消"));
    expect(emitted().cancel).toHaveLength(1);
    expect(screen.queryByText("确认删除？")).toBeNull();
  });

  it("受控 open：确认/取消只回调 update:open，面板由父级关闭", async () => {
    const { emitted } = render(ControlledHost);
    expect(screen.getByText("确认删除？")).toBeInTheDocument();
    await userEvent.click(screen.getByText("确认"));
    expect(emitted()["update:open"]).toEqual([[false]]);
    expect(emitted().confirm).toHaveLength(1);
    await nextTick();
    // 父级未回写 open → 面板仍打开（受控语义：不自行变更）
    expect(screen.getByText("确认删除？")).toBeInTheDocument();
  });

  it("非受控：触发器点击打开，Esc / 遮罩外关闭走 floating 关闭策略", async () => {
    render(TriggerHost);
    await userEvent.click(screen.getByText("删除"));
    expect(screen.getByText("确认删除？")).toBeInTheDocument();
    await userEvent.click(screen.getByText("取消"));
    expect(screen.queryByText("确认删除？")).toBeNull();
  });
});
