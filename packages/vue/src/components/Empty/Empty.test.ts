import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Empty from "./Empty.vue";

describe("Empty", () => {
  it("默认 no-data 场景：默认文案 + heading 语义 + 文档框图形", () => {
    render(Empty);
    const title = screen.getByRole("heading", { level: 2 });
    expect(title).toHaveTextContent("暂无数据");
    expect(title.closest(".ax-empty")).toBeInTheDocument();
    expect(document.querySelector(".ax-empty__desc")).toHaveTextContent("这里还没有任何内容");
    expect(document.querySelector("svg.ax-empty__figure")).not.toBeNull();
  });

  it.each([
    ["no-results", "没有找到结果", "换个关键词试试，或调整筛选条件"],
    ["no-permission", "无访问权限", "你没有查看此内容的权限，可向管理员申请"],
  ] as const)("%s 场景默认文案", (scene, title, desc) => {
    render(Empty, { props: { scene } });
    expect(screen.getByRole("heading")).toHaveTextContent(title);
    expect(document.querySelector(".ax-empty__desc")).toHaveTextContent(desc);
  });

  it("title / description / action 插槽覆盖默认文案", () => {
    render(Empty, {
      slots: {
        title: "自定义标题",
        description: "自定义说明",
        action: "<button>去创建</button>",
      },
    });
    expect(screen.getByRole("heading")).toHaveTextContent("自定义标题");
    expect(document.querySelector(".ax-empty__desc")).toHaveTextContent("自定义说明");
    expect(document.querySelector(".ax-empty__action button")).toHaveTextContent("去创建");
  });

  it("无 action 插槽时不渲染操作行", () => {
    render(Empty);
    expect(document.querySelector(".ax-empty__action")).toBeNull();
  });
});
