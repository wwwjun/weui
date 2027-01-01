import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Kbd from "./Kbd.vue";

describe("Kbd", () => {
  it("kbd 元素 + ax-kbd 类", () => {
    render(Kbd, { slots: { default: "⌘" } });
    const el = document.querySelector("kbd.ax-kbd")!;
    expect(el).toHaveTextContent("⌘");
  });
});
