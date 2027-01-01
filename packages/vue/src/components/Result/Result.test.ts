import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Result from "./Result.vue";

describe("Result", () => {
  it("四态默认标题与图形", () => {
    const cases = [
      ["success", "操作成功"],
      ["error", "操作失败"],
      ["404", "页面不存在"],
      ["no-permission", "无访问权限"],
    ] as const;
    for (const [status, title] of cases) {
      render(Result, { props: { status } });
      const root = document.querySelector(".ax-result")!;
      expect(root).toHaveClass(`ax-result--${status}`);
      expect(root.querySelector(".ax-result__title")).toHaveTextContent(title);
      document.body.innerHTML = "";
    }
  });

  it("404 用等宽大字，其余为线描图形", () => {
    render(Result, { props: { status: "404" } });
    expect(document.querySelector(".ax-result__code")).toHaveTextContent("404");
    expect(document.querySelector("svg.ax-result__figure")).toBeNull();
  });

  it("title / description 插槽覆盖默认", () => {
    render(Result, {
      props: { status: "success" },
      slots: { title: "提交成功", description: "审核通过后将在 3 个工作日内发布" },
    });
    expect(document.querySelector(".ax-result__title")).toHaveTextContent("提交成功");
    expect(document.querySelector(".ax-result__desc")).toHaveTextContent("审核通过后将在 3 个工作日内发布");
  });

  it("主 / 次操作插槽；stacked 纵向修饰", () => {
    const { unmount } = render(Result, {
      props: { status: "success" },
      slots: { primaryAction: "<button>返回首页</button>", secondaryAction: "<button>查看详情</button>" },
    });
    expect(document.querySelectorAll(".ax-result__action")).toHaveLength(2);
    expect(document.querySelector(".ax-result__actions")!.className).not.toContain("ax-result__actions--stacked");
    unmount();
    render(Result, {
      props: { status: "success", stacked: true },
      slots: { primaryAction: "<button>返回首页</button>" },
    });
    expect(document.querySelector(".ax-result__actions")).toHaveClass("ax-result__actions--stacked");
  });

  it("无操作插槽时不渲染操作行", () => {
    render(Result, { props: { status: "error" } });
    expect(document.querySelector(".ax-result__actions")).toBeNull();
  });
});
