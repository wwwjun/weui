import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Divider from "./Divider.vue";

describe("Divider", () => {
  it("无文字时是装饰性分隔（role=separator）", () => {
    render(Divider);
    const el = screen.getByRole("separator");
    expect(el).toHaveClass("ax-divider");
    expect(el).not.toHaveAttribute("aria-orientation");
  });

  it("竖直：aria-orientation=vertical", () => {
    render(Divider, { props: { orientation: "vertical" } });
    expect(screen.getByRole("separator")).toHaveClass("ax-divider--vertical");
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  });

  it("带文字时不加 role（separator 的子内容对辅助技术是隐藏的）", () => {
    render(Divider, { slots: { default: "或" } });
    expect(screen.queryByRole("separator")).toBeNull();
    expect(document.querySelector(".ax-divider__text")).toHaveTextContent("或");
    expect(document.querySelector(".ax-divider")).not.toHaveAttribute("role");
  });

  it("虚线修饰仅水平生效", () => {
    render(Divider, { props: { dashed: true } });
    expect(screen.getByRole("separator")).toHaveClass("ax-divider--dashed");
  });

  it("竖直时不出现虚线修饰类", () => {
    render(Divider, { props: { orientation: "vertical", dashed: true } });
    expect(screen.getByRole("separator")).not.toHaveClass("ax-divider--dashed");
  });
});
