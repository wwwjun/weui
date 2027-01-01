import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Alert.test.harness.svelte";

describe("Alert", () => {
  it.each(["info", "success", "warning", "danger"] as const)("渲染 %s 状态类", (variant) => {
    render(Harness, { props: { variant, text: "提示" } });
    expect(screen.getByRole("status")).toHaveClass("ax-alert", `ax-alert--${variant}`);
  });

  it("默认 info；一般提示用 role=status", () => {
    render(Harness, { props: { text: "提示" } });
    expect(screen.getByRole("status")).toHaveClass("ax-alert--info");
  });

  it("urgent 时用 role=alert 打断朗读", () => {
    render(Harness, { props: { urgent: true, text: "保存失败" } });
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("前置状态图标为 aria-hidden 装饰", () => {
    render(Harness, { props: { variant: "info", text: "提示" } });
    const icon = screen.getByRole("status").querySelector(".ax-alert__icon")!;
    expect(icon).toHaveClass("ax-icon");
    // 图标为 aria-hidden 装饰，状态由文字与竖线承载
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("标题 500 权重容器与正文分离", () => {
    render(Harness, { props: { title: "上传失败", text: "网络中断，请重试" } });
    expect(screen.getByText("上传失败")).toHaveClass("ax-alert__title");
    expect(screen.getByText("网络中断，请重试")).toHaveClass("ax-alert__body");
  });

  it("closable 时关闭按钮带默认 aria-label，点击整条消失并回调", async () => {
    const user = userEvent.setup();
    const onclose = vi.fn();
    render(Harness, { props: { closable: true, onclose, text: "可关闭" } });
    const close = screen.getByRole("button", { name: "关闭提示" });
    await user.click(close);
    expect(onclose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("可关闭")).toBeNull();
  });

  it("closeLabel 自定义可访问名称", () => {
    render(Harness, { props: { closable: true, closeLabel: "知道了", text: "提示" } });
    expect(screen.getByRole("button", { name: "知道了" })).toBeInTheDocument();
  });

  it("不可关闭时不渲染关闭按钮", () => {
    render(Harness, { props: { text: "提示" } });
    expect(screen.queryByRole("button")).toBeNull();
  });
});
