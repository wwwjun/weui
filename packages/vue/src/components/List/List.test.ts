import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import List from "./List.vue";

const items = [
  {
    key: "1",
    title: "千里江山图",
    description: "北宋 · 王希孟",
    extra: "在展",
    actions: [
      { key: "view", label: "查看" },
      { key: "edit", label: "编辑" },
      { key: "remove", label: "删除", danger: true },
      { key: "extra", label: "多余" },
    ],
  },
  {
    key: "2",
    title: "溪山行旅图",
    actions: [{ key: "view", label: "查看", href: "/items/2" }],
  },
];

describe("List", () => {
  it("ul/li 结构；标题 + 描述 + 行尾 extra", () => {
    render(List, { props: { items } });
    expect(document.querySelector("ul.ax-list")!.children).toHaveLength(2);
    expect(screen.getByText("千里江山图")).toHaveClass("ax-list__title");
    expect(screen.getByText("北宋 · 王希孟")).toHaveClass("ax-list__desc");
    expect(screen.getByText("在展")).toHaveClass("ax-list__extra");
  });

  it("行内操作最多 2 个（超出截断）；danger 修饰", () => {
    render(List, { props: { items } });
    const actions = document.querySelectorAll(".ax-list__item:first-child .ax-list__action");
    expect(actions).toHaveLength(2);
    expect(screen.queryByText("删除")).toBeNull();
    expect(screen.queryByText("多余")).toBeNull();
  });

  it("danger 操作转 danger 色（截断内）", () => {
    render(List, {
      props: {
        items: [
          {
            key: "1",
            title: "甲",
            actions: [
              { key: "a", label: "编辑" },
              { key: "b", label: "删除", danger: true },
            ],
          },
        ],
      },
    });
    expect(screen.getByRole("button", { name: "删除" })).toHaveClass("ax-list__action--danger");
  });

  it("href 操作渲染为链接", async () => {
    render(List, { props: { items } });
    const link = screen.getByRole("link", { name: "查看" });
    expect(link).toHaveAttribute("href", "/items/2");
  });

  it("操作点击触发回调", async () => {
    const onEdit = vi.fn();
    render(List, {
      props: {
        items: [{ key: "1", title: "甲", actions: [{ key: "edit", label: "编辑", onClick: onEdit }] }],
      },
    });
    await userEvent.click(screen.getByRole("button", { name: "编辑" }));
    expect(onEdit).toHaveBeenCalled();
  });

  it("无描述 / extra / actions 时对应节点不渲染", () => {
    render(List, { props: { items: [{ key: "1", title: "仅标题" }] } });
    expect(document.querySelector(".ax-list__desc")).toBeNull();
    expect(document.querySelector(".ax-list__extra")).toBeNull();
    expect(document.querySelector(".ax-list__actions")).toBeNull();
  });
});
