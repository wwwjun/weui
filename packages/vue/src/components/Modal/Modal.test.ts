import { nextTick } from "vue";
import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Modal from "./Modal.vue";

const ModalHost = {
  props: ["confirm", "danger", "okText", "cancelText"],
  emits: ["ok", "cancel", "update:open"],
  data: () => ({ open: false }),
  methods: {
    handleOk() {
      (this as any).$emit("ok");
    },
  },
  template: `
    <div>
      <button type="button" @click="open = true">打开</button>
      <Modal v-model:open="open" :confirm="confirm" :danger="danger" :ok-text="okText" :cancel-text="cancelText" @ok="handleOk" @cancel="$emit('cancel')">
        <template #title>确认操作</template>
        正文内容
        <template v-if="!confirm" #footer>
          <button type="button" @click="open = false">取消</button>
        </template>
      </Modal>
    </div>
  `,
  components: { Modal },
};

const NestedHost = {
  emits: ["outerCancel", "innerCancel", "update:open"],
  data: () => ({ outer: false, inner: false }),
  template: `
    <div>
      <button type="button" @click="outer = true">打开外层</button>
      <Modal v-model:open="outer" @cancel="$emit('outerCancel')">
        <template #title>外层</template>
        外层正文
        <template #footer>
          <button type="button" @click="inner = true">打开内层</button>
        </template>
      </Modal>
      <Modal v-model:open="inner" @cancel="$emit('innerCancel')">
        <template #title>内层</template>
        内层正文
        <template #footer>
          <button type="button">内层按钮</button>
        </template>
      </Modal>
    </div>
  `,
  components: { Modal },
};

describe("Modal", () => {
  it("打开：遮罩 + role=dialog + aria-modal + 标题关联；关闭后移除", async () => {
    render(ModalHost);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("ax-modal");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)).toHaveTextContent("确认操作");
    expect(dialog.querySelector(".ax-modal__body")).toHaveTextContent("正文内容");
    expect(document.querySelector(".ax-modal__scrim")).toBeInTheDocument();
    // 焦点移入面板内第一个可聚焦元素
    expect(document.activeElement).not.toBe(document.body);
    await userEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("确认形态：？徽章 + 固定确认/取消；danger 变体", async () => {
    const onOk = vi.fn();
    render(ModalHost, { props: { confirm: true, danger: true }, attrs: { onOk } });
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    expect(document.querySelector(".ax-modal__badge")).toHaveTextContent("？");
    expect(document.querySelector(".ax-modal__badge")).toHaveClass("ax-modal__badge--danger");
    const ok = screen.getByRole("button", { name: "确认" });
    expect(ok).toHaveClass("ax-button--danger");
    await userEvent.click(ok);
    expect(onOk).toHaveBeenCalled();
  });

  it("Esc 与遮罩点击走取消；焦点回原位", async () => {
    const onCancel = vi.fn();
    render(ModalHost, { props: { onCancel } });
    const opener = screen.getByRole("button", { name: "打开" });
    await userEvent.click(opener);
    fireEvent.keyDown(document, { key: "Escape" });
    await Promise.resolve();
    expect(onCancel).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
    // 焦点回到打开前的元素
    expect(document.activeElement).toBe(opener);
    // 遮罩点击
    await userEvent.click(opener);
    fireEvent.click(document.querySelector(".ax-modal__scrim")!);
    await Promise.resolve();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("打开时锁定 body 滚动，关闭后恢复", async () => {
    render(ModalHost);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    expect(document.body.style.overflow).toBe("hidden");
    await userEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("多层同时打开：仅最上层持有焦点陷阱与 Esc，全部关闭才恢复滚动", async () => {
    const outerCancel = vi.fn();
    const innerCancel = vi.fn();
    const { unmount } = render(NestedHost, {
      props: { onOuterCancel: outerCancel, onInnerCancel: innerCancel },
    });

    await userEvent.click(screen.getByRole("button", { name: "打开外层" }));
    await nextTick();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);

    await userEvent.click(screen.getByRole("button", { name: "打开内层" }));
    await nextTick();
    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    const outerDialog = dialogs[0]!;
    const innerDialog = dialogs[1]!;
    // 焦点落在最上层（内层）面板内
    expect(innerDialog.contains(document.activeElement)).toBe(true);

    // 焦点移到两层之外：被最上层拉回
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    expect(innerDialog.contains(document.activeElement)).toBe(true);

    // Esc 只关闭最上层
    fireEvent.keyDown(document, { key: "Escape" });
    await nextTick();
    expect(innerCancel).toHaveBeenCalledTimes(1);
    expect(outerCancel).not.toHaveBeenCalled();

    // 关闭内层后：焦点恢复在外层内，滚动仍锁定
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(document.body.style.overflow).toBe("hidden");
    expect(outerDialog.contains(document.activeElement)).toBe(true);

    unmount();
    expect(document.body.style.overflow).not.toBe("hidden");
    outside.remove();
  });
});

