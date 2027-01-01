import { render } from "@testing-library/vue";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import Avatar from "./Avatar.vue";
import { AvatarGroup } from "./AvatarGroup";

describe("Avatar", () => {
  it("默认 md 档圆形，无图用姓氏单字", () => {
    render(Avatar, { slots: { default: "顾恺之" } });
    const el = document.querySelector(".ax-avatar")!;
    expect(el).toHaveClass("ax-avatar--md");
    expect(el.querySelector(".ax-avatar__initial")).toHaveTextContent("顾");
  });

  it("三档尺寸修饰类", () => {
    render(Avatar, { props: { size: "lg" }, slots: { default: "范宽" } });
    expect(document.querySelector(".ax-avatar")).toHaveClass("ax-avatar--lg");
  });

  it("有图渲染 img 并带 alt；加载失败回退首字", async () => {
    const { unmount } = render(Avatar, {
      props: { src: "/x.png", alt: "头像" },
      slots: { default: "王希孟" },
    });
    const img = document.querySelector("img.ax-avatar__img")!;
    expect(img).toHaveAttribute("alt", "头像");
    // 触发图片加载失败 → 回退首字
    img.dispatchEvent(new Event("error"));
    await Promise.resolve();
    expect(document.querySelector(".ax-avatar__initial")).toHaveTextContent("王");
    unmount();
  });

  it("状态圆点 aria-hidden，不承载唯一信息", () => {
    render(Avatar, { props: { status: "success" }, slots: { default: "甲" } });
    const dot = document.querySelector(".ax-avatar__dot")!;
    expect(dot).toHaveClass("ax-avatar__dot--success");
    expect(dot).toHaveAttribute("aria-hidden", "true");
  });
});

describe("AvatarGroup", () => {
  it("默认最多 4 个，超出折叠为 +N 等宽计数", () => {
    render(AvatarGroup, {
      slots: {
        default: [1, 2, 3, 4, 5].map((i) => h(Avatar, () => `人${i}`)),
      },
    });
    const group = document.querySelector(".ax-avatar-group")!;
    expect(group.querySelectorAll(".ax-avatar")).toHaveLength(5);
    expect(group.querySelector(".ax-avatar--more")).toHaveTextContent("+1");
  });

  it("max 控制；未超出时不渲染计数", () => {
    const { unmount } = render(AvatarGroup, {
      props: { max: 2 },
      slots: { default: [h(Avatar, () => "甲"), h(Avatar, () => "乙"), h(Avatar, () => "丙")] },
    });
    expect(document.querySelector(".ax-avatar-group")!.querySelector(".ax-avatar--more")).toHaveTextContent("+1");
    unmount();
    render(AvatarGroup, { slots: { default: [h(Avatar, () => "甲")] } });
    expect(document.querySelector(".ax-avatar-group")!.querySelector(".ax-avatar--more")).toBeNull();
  });

  it("组 size 注入未指定 size 的子头像；子头像显式 size 优先", () => {
    render(AvatarGroup, {
      props: { size: "lg" },
      slots: { default: [h(Avatar, () => "甲"), h(Avatar, { size: "sm" }, () => "乙")] },
    });
    const avatars = document.querySelectorAll(".ax-avatar");
    expect(avatars[0]).toHaveClass("ax-avatar--lg");
    expect(avatars[1]).toHaveClass("ax-avatar--sm");
  });
});
