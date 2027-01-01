import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Harness from "./Kbd.test.harness.svelte";

describe("Kbd", () => {
  it("渲染 kbd 语义标签", () => {
    render(Harness, { props: { text: "Ctrl" } });
    const key = screen.getByText("Ctrl");
    expect(key.tagName.toLowerCase()).toBe("kbd");
    expect(key).toHaveClass("ax-kbd");
  });

  it("保留子内容原样", () => {
    render(Harness, { props: { text: "Esc" } });
    expect(screen.getByText("Esc").tagName.toLowerCase()).toBe("kbd");
  });
});
