import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Alert from "./Alert.vue";

describe("Alert", () => {
  it("默认 info、role=status；标题与正文", () => {
    render(Alert, { slots: { title: "提示标题", default: "提示正文" } });
    const alert = screen.getByRole("status");
    expect(alert).toHaveClass("ax-alert", "ax-alert--info");
    expect(alert.querySelector(".ax-alert__title")).toHaveTextContent("提示标题");
    expect(alert.querySelector(".ax-alert__body")).toHaveTextContent("提示正文");
    expect(alert.querySelector("svg.ax-alert__icon")).not.toBeNull();
  });

  it.each([
    ["success", "ax-alert--success"],
    ["warning", "ax-alert--warning"],
    ["danger", "ax-alert--danger"],
  ] as const)("支持 %s 变体", (variant, cls) => {
    render(Alert, { props: { variant }, slots: { default: "内容" } });
    expect(screen.getByRole("status")).toHaveClass(cls);
  });

  it("urgent 时用 role=alert 打断朗读", () => {
    render(Alert, { props: { urgent: true }, slots: { default: "紧急" } });
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("closable：关闭后整条消失并触发 close 事件", async () => {
    const onClose = vi.fn();
    render(Alert, { props: { closable: true, onClose }, slots: { default: "可关闭" } });
    await userEvent.click(screen.getByRole("button", { name: "关闭提示" }));
    expect(onClose).toHaveBeenCalled();
    expect(document.querySelector(".ax-alert")).toBeNull();
  });

  it("closeLabel 可自定义", () => {
    render(Alert, { props: { closable: true, closeLabel: "知道了" }, slots: { default: "内容" } });
    expect(screen.getByRole("button", { name: "知道了" })).toBeInTheDocument();
  });
});
