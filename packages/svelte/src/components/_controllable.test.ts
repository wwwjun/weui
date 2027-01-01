import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./_controllable.test.harness.svelte";

describe("useControllableState", () => {
  it("非受控：内部维护状态并回调 onChange(next, prev)", async () => {
    const user = userEvent.setup();
    const onchange = vi.fn();
    render(Harness, { props: { onchange } });
    await user.click(screen.getByRole("button", { name: "计数 0" }));
    expect(screen.getByRole("button", { name: "计数 1" })).toBeInTheDocument();
    expect(onchange).toHaveBeenCalledWith(1, 0);
  });

  it("受控：不自行改变，只回调", async () => {
    const user = userEvent.setup();
    const onchange = vi.fn();
    render(Harness, { props: { value: 5, onchange } });
    await user.click(screen.getByRole("button", { name: "计数 5" }));
    expect(screen.getByRole("button", { name: "计数 5" })).toBeInTheDocument();
    expect(onchange).toHaveBeenCalledWith(6, 5);
  });

  it("值未变化时不回调", async () => {
    const user = userEvent.setup();
    const onchange = vi.fn();
    render(Harness, { props: { onchange } });
    await user.click(screen.getByRole("button", { name: "不变" }));
    expect(onchange).not.toHaveBeenCalled();
  });
});
