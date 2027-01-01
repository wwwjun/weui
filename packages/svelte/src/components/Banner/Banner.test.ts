import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import Harness from "./Banner.test.harness.svelte";

describe("Banner", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("默认 role=status；urgent 转 alert；四类状态落对应 class", async () => {
    const { rerender } = render(Harness, { props: {} });
    expect(screen.getByRole("status")).toHaveTextContent("常规通知");
    expect(document.querySelector(".ax-banner--info")).not.toBeNull();
    await rerender({ text: "紧急通知", urgent: true });
    expect(screen.getByRole("alert")).toHaveTextContent("紧急通知");
    await rerender({ text: "失败通知", variant: "danger" });
    expect(document.querySelector(".ax-banner--danger")).not.toBeNull();
    await rerender({ text: "成功通知", variant: "success" });
    expect(document.querySelector(".ax-banner--success")).not.toBeNull();
    await rerender({ text: "警告通知", variant: "warning" });
    expect(document.querySelector(".ax-banner--warning")).not.toBeNull();
  });

  it("closable 关闭后消失并回调；未配 storageKey 不写 localStorage", async () => {
    const onClose = vi.fn();
    render(Harness, { props: { text: "可关闭通知", closable: true, onClose } });
    fireEvent.click(screen.getByRole("button", { name: "关闭横幅" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("storageKey 关闭偏好持久化，重挂载不再出现", async () => {
    const onClose = vi.fn();
    const { unmount } = render(Harness, {
      props: { text: "停机维护公告", closable: true, storageKey: "notice-2026", onClose },
    });
    fireEvent.click(screen.getByRole("button", { name: "关闭横幅" }));
    expect(localStorage.getItem("ax-banner-notice-2026")).toBe("closed");
    unmount();
    render(Harness, { props: { text: "停机维护公告", closable: true, storageKey: "notice-2026" } });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("action 插槽渲染操作", () => {
    render(Harness, { props: { text: "新版本已发布", withAction: true } });
    expect(screen.getByRole("button", { name: "查看详情" })).toBeInTheDocument();
  });
});
