import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Harness from "./Result.test.harness.svelte";

describe("Result", () => {
  it.each(["success", "error", "404", "no-permission"] as const)(
    "%s 渲染默认标题与图形",
    (status) => {
      render(Harness, { props: { status } });
      expect(document.querySelector(".ax-result")).toHaveClass(`ax-result--${status}`);
      expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
      if (status === "404") {
        expect(screen.getByText("404")).toHaveClass("ax-result__code");
      } else {
        expect(document.querySelector("svg")).not.toBeNull();
      }
    },
  );

  it("成功与失败图形都渲染线描 SVG", () => {
    render(Harness, { props: { status: "success" } });
    expect(document.querySelector(".ax-result__figure")).not.toBeNull();
    render(Harness, { props: { status: "error" } });
    expect(document.querySelectorAll(".ax-result__figure").length).toBe(2);
  });

  it("自定义标题与说明覆盖默认", () => {
    render(Harness, { props: { status: "error", title: "保存失败", description: "网络中断，请重试" } });
    expect(screen.getByText("保存失败")).toBeInTheDocument();
    expect(screen.getAllByText("保存失败").length).toBe(1);
    expect(screen.queryByText("操作失败")).toBeNull();
  });

  it("主次两个操作横向排列", () => {
    render(Harness, {
      props: { status: "success", primaryLabel: "返回列表", secondaryLabel: "继续录入" },
    });
    const actions = screen.getByRole("button", { name: "返回列表" }).closest(".ax-result__actions")!;
    expect(actions.children.length).toBe(2);
    expect(actions).not.toHaveClass("ax-result__actions--stacked");
  });

  it("stacked 时纵向排列", () => {
    render(Harness, {
      props: { status: "404", primaryLabel: "返回首页", secondaryLabel: "联系管理员", stacked: true },
    });
    expect(screen.getByRole("button", { name: "返回首页" }).closest(".ax-result__actions")).toHaveClass(
      "ax-result__actions--stacked",
    );
  });

  it("无操作时不渲染操作区", () => {
    render(Harness, { props: { status: "404" } });
    expect(document.querySelector(".ax-result__actions")).toBeNull();
  });
});
