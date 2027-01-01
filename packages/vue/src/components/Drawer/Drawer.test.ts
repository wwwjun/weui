import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Drawer from "./Drawer.vue";

const DrawerHost = {
  emits: ["close", "update:open"],
  data: () => ({ open: false }),
  template: `
    <div>
      <button type="button" @click="open = true">打开抽屉</button>
      <Drawer v-model:open="open" @close="$emit('close')">
        <template #title>藏品详情</template>
        抽屉正文
      </Drawer>
    </div>
  `,
  components: { Drawer },
};

describe("Drawer", () => {
  it("右侧滑入：role=dialog + 标题 + 关闭按钮；data-placement；关闭后移除", async () => {
    render(DrawerHost);
    await userEvent.click(screen.getByRole("button", { name: "打开抽屉" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("ax-drawer");
    expect(dialog).toHaveAttribute("data-placement", "right");
    expect(dialog.querySelector(".ax-drawer__title")).toHaveTextContent("藏品详情");
    expect(dialog.querySelector(".ax-drawer__body")).toHaveTextContent("抽屉正文");
    expect(screen.getByRole("button", { name: "关闭" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("语义：aria-modal + aria-labelledby 标题关联；遮罩 aria-hidden", async () => {
    render(DrawerHost);
    await userEvent.click(screen.getByRole("button", { name: "打开抽屉" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)).toHaveTextContent("藏品详情");
    expect(document.querySelector(".ax-drawer__scrim")).toHaveAttribute("aria-hidden", "true");
  });

  it("关闭按钮 / Esc / 遮罩三条路径都触发 close；点面板内部不关闭", async () => {
    const onClose = vi.fn();
    render(DrawerHost, { props: { onClose } });
    await userEvent.click(screen.getByRole("button", { name: "打开抽屉" }));
    await userEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "打开抽屉" }));
    fireEvent.keyDown(document, { key: "Escape" });
    await Promise.resolve();
    expect(onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole("button", { name: "打开抽屉" }));
    fireEvent.click(document.querySelector(".ax-drawer__scrim")!);
    await Promise.resolve();
    expect(onClose).toHaveBeenCalledTimes(3);
    expect(screen.queryByRole("dialog")).toBeNull();

    // 点面板内部不关闭
    await userEvent.click(screen.getByRole("button", { name: "打开抽屉" }));
    fireEvent.click(screen.getByText("抽屉正文"));
    expect(onClose).toHaveBeenCalledTimes(3);
    await userEvent.click(screen.getByRole("button", { name: "关闭" }));
  });

  it("焦点管理：打开焦点移入抽屉并锁定在内；关闭后焦点回触发元素", async () => {
    render(DrawerHost);
    const trigger = screen.getByRole("button", { name: "打开抽屉" });
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    // 打开后焦点移入面板
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    // Tab 越过末尾循环回面板内
    await userEvent.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await userEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("关闭回调闭环：@close 通知父级同步关闭，不出现只能关一半", async () => {
    const Host = {
      emits: ["close"],
      data: () => ({ open: true }),
      template: `
        <Drawer :open="open" @update:open="open = $event" @close="$emit('close')">
          <template #title>闭环抽屉</template>
          正文
        </Drawer>
      `,
      components: { Drawer },
    };
    const { emitted } = render(Host);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "关闭" }));
    // 内部关闭入口 → close 事件发出，父级回写后面板彻底移除（不留半关状态）
    expect(emitted().close).toHaveLength(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
