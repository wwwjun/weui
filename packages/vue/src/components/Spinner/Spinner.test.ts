import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Spinner from "./Spinner.vue";

describe("Spinner", () => {
  it("默认 md 档，对辅助技术隐藏", () => {
    render(Spinner);
    const el = document.querySelector(".ax-spinner")!;
    expect(el).toHaveClass("ax-spinner--md");
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("支持 sm 档（按钮内 16px）", () => {
    render(Spinner, { props: { size: "sm" } });
    expect(document.querySelector(".ax-spinner")).toHaveClass("ax-spinner--sm");
  });

  it("提供 label 时成为 role=status 并播报", () => {
    render(Spinner, { props: { label: "加载中" } });
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-label", "加载中");
    expect(status).not.toHaveAttribute("aria-hidden");
  });
});
