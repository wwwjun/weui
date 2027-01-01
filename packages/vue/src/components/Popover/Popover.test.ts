import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Popover from "./Popover.vue";
import Popconfirm from "../Popconfirm/Popconfirm.vue";

const PopoverHost = {
  props: ["title", "ariaLabel"],
  template: `
    <Popover :title="title" :aria-label="ariaLabel">
      <template #trigger="{ open, toggle }">
        <button type="button" :aria-expanded="open" aria-haspopup="dialog" @click="toggle">更多</button>
      </template>
      面板正文内容
    </Popover>
  `,
  components: { Popover },
};

const PopconfirmHost = {
  props: ["title", "description", "danger", "onConfirm", "onCancel"],
  emits: ["confirm", "cancel"],
  template: `
    <Popconfirm :title="title" :description="description" :danger="danger" @confirm="$emit('confirm')" @cancel="$emit('cancel')">
      <template #trigger="{ open, toggle }">
        <button type="button" :aria-expanded="open" @click="toggle">删除</button>
      </template>
    </Popconfirm>
  `,
  components: { Popconfirm },
};

describe("Popover", () => {
  it("触发器点击开合；面板 role=dialog", async () => {
    render(PopoverHost, { props: { title: "面板标题" } });
    const trigger = screen.getByRole("button", { name: "更多" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("ax-popover");
    expect(dialog).toHaveTextContent("面板正文内容");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    // title 提供 aria-labelledby 关联
    expect(dialog).toHaveAttribute("aria-labelledby");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)).toHaveTextContent("面板标题");
  });

  it("无 title 时用 ariaLabel", async () => {
    render(PopoverHost, { props: { ariaLabel: "操作面板" } });
    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-label", "操作面板");
    expect(screen.getByRole("dialog").hasAttribute("aria-labelledby")).toBe(false);
  });

  it("Esc 关闭", async () => {
    render(PopoverHost, { props: {} });
    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    fireEvent.keyDown(document, { key: "Escape" });
    await Promise.resolve();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("Popconfirm", () => {
  it("标题 + 说明 + 确认 / 取消两按钮；danger 确认形态", async () => {
    render(PopconfirmHost, {
      props: { title: "确认删除该藏品？", description: "删除后不可恢复", danger: true },
    });
    await userEvent.click(screen.getByRole("button", { name: "删除" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("ax-popconfirm");
    expect(dialog.querySelector(".ax-popconfirm__title")).toHaveTextContent("确认删除该藏品？");
    expect(dialog.querySelector(".ax-popconfirm__desc")).toHaveTextContent("删除后不可恢复");
    expect(screen.getByRole("button", { name: "确认" })).toHaveClass("ax-button--danger");
    expect(screen.getByRole("button", { name: "取消" })).toHaveClass("ax-button--secondary");
  });

  it("默认焦点在取消（取消在前）", async () => {
    render(PopconfirmHost, { props: { title: "确认？" } });
    await userEvent.click(screen.getByRole("button", { name: "删除" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "取消" }));
  });

  it("确认 / 取消分别触发对应事件并关闭", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { unmount } = render(PopconfirmHost, {
      props: { title: "确认？", onConfirm, onCancel },
    });
    await userEvent.click(screen.getByRole("button", { name: "删除" }));
    await userEvent.click(screen.getByRole("button", { name: "确认" }));
    expect(onConfirm).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();
    render(PopconfirmHost, { props: { title: "确认？", onCancel } });
    await userEvent.click(screen.getByRole("button", { name: "删除" }));
    await userEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
