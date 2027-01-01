import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Search from "./Search.svelte";

describe("Search", () => {
  it("渲染输入框 + 放大镜 + 清除按钮；输入后清除可用", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Search, { props: { placeholder: "检索画卷", onChange } });
    const input = screen.getByPlaceholderText("检索画卷");
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
    await user.type(input, "山水");
    expect(onChange).toHaveBeenLastCalledWith("山水");
    const clear = screen.getByRole("button", { name: "清除" });
    await user.click(clear);
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(input).toHaveValue("");
  });

  it("回车触发 onSearch", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(Search, { props: { onSearch, defaultValue: "花鸟" } });
    const input = screen.getByRole("searchbox");
    input.focus();
    await user.keyboard("{Enter}");
    expect(onSearch).toHaveBeenCalledWith("花鸟");
  });

  it("受控 value：外部变化同步", async () => {
    const { rerender } = render(Search, { props: { value: "初" } });
    expect(screen.getByRole("searchbox")).toHaveValue("初");
    await rerender({ value: "雪" });
    expect(screen.getByRole("searchbox")).toHaveValue("雪");
  });
});
