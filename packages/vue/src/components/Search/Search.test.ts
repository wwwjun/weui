import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Search from "./Search.vue";

const Host = {
  props: ["placeholder", "debounce", "onSearch"],
  emits: ["change"],
  data: () => ({ value: "" }),
  template: `
    <Search v-model:value="value" :placeholder="placeholder" :debounce="debounce" @change="(v) => $emit('change', v)" />
  `,
  components: { Search },
} as any;

describe("Search", () => {
  it("渲染输入框 + 放大镜 + 清除按钮；输入后清除可用", async () => {
    const onChange = vi.fn();
    render(Host, { props: { placeholder: "检索画卷" }, attrs: { onChange } });
    const input = screen.getByPlaceholderText("检索画卷");
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
    await userEvent.type(input, "山水");
    expect(onChange).toHaveBeenLastCalledWith("山水");
    const clear = screen.getByRole("button", { name: "清除" });
    await userEvent.click(clear);
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(input).toHaveValue("");
  });

  it("回车触发 onSearch；Enter 立即不打防抖", async () => {
    const onSearch = vi.fn();
    render(Search, { props: { onSearch, defaultValue: "花鸟" } });
    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter" });
    expect(onSearch).toHaveBeenCalledWith("花鸟");
  });

  it("防抖：输入变化延迟触发 onSearch", async () => {
    vi.useFakeTimers();
    try {
      const onSearch = vi.fn();
      render(Search, { props: { onSearch, debounce: 300 } });
      const input = screen.getByRole("searchbox");
      fireEvent.input(input, { target: { value: "溪山" } });
      expect(onSearch).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(300);
      expect(onSearch).toHaveBeenCalledWith("溪山");
    } finally {
      vi.useRealTimers();
    }
  });

  it("受控 value：外部变化同步", async () => {
    const wrapper = {
      components: { Search },
      data: () => ({ value: "初" }),
      template: `
        <div>
          <Search v-model:value="value" />
          <button type="button" @click="value = '雪'">改值</button>
        </div>
      `,
    };
    render(wrapper);
    expect(screen.getByRole("searchbox")).toHaveValue("初");
    await userEvent.click(screen.getByRole("button", { name: "改值" }));
    expect(screen.getByRole("searchbox")).toHaveValue("雪");
  });
});
