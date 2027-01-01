import { render, screen } from "@testing-library/svelte";
import { fireEvent } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Harness from "./Avatar.test.harness.svelte";

describe("Avatar", () => {
  it("默认 md 尺寸；sm / lg 映射到对应类", () => {
    render(Harness, { props: { mode: "avatar", text: "苏轼" } });
    const el = document.querySelector(".ax-avatar")!;
    expect(el).toHaveClass("ax-avatar", "ax-avatar--md");
  });

  it("sm / lg 映射到对应类", () => {
    render(Harness, { props: { mode: "avatar", text: "米芾", size: "sm" } });
    expect(document.querySelector(".ax-avatar")).toHaveClass("ax-avatar--sm");
  });

  it("无图时取姓氏首字", () => {
    render(Harness, { props: { mode: "avatar", text: "王维" } });
    expect(screen.getByText("王")).toBeInTheDocument();
    expect(screen.queryByText("王维")).toBeNull();
  });

  it("有图时渲染 img 并带 alt；失败回退首字", async () => {
    render(Harness, { props: { mode: "avatar", text: "范宽", src: "/xi-shan.jpg", alt: "溪山行旅" } });
    const img = screen.getByRole("img", { name: "溪山行旅" });
    expect(img).toHaveClass("ax-avatar__img");
    await fireEvent.error(img);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("范")).toBeInTheDocument();
  });

  it("img 缺省 alt 时空字符串，不致读出 URL", () => {
    render(Harness, { props: { mode: "avatar", text: "佚名", src: "/a.png" } });
    const img = document.querySelector("img")!;
    expect(img).toHaveAttribute("alt", "");
  });

  it.each([
    ["success", "ax-avatar__dot--success"],
    ["warning", "ax-avatar__dot--warning"],
    ["danger", "ax-avatar__dot--danger"],
  ] as const)("状态圆点 %s 映射到对应类，且对辅助技术隐藏", (status, cls) => {
    render(Harness, { props: { mode: "avatar", text: "米友仁", status } });
    const dot = document.querySelector(".ax-avatar__dot");
    expect(dot).toHaveClass(cls);
    expect(dot).toHaveAttribute("aria-hidden", "true");
  });
});

describe("AvatarGroup", () => {
  it("默认最多展示 4 个，超出折叠为 +N 计数", () => {
    render(Harness, {
      props: { mode: "group", texts: ["甲", "乙", "丙", "丁", "戊", "己"] },
    });
    const group = document.querySelector(".ax-avatar-group")!;
    expect(group.querySelectorAll(".ax-avatar").length).toBe(5); // 4 + 1 个计数
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.queryByText("戊")).toBeNull();
  });

  it("max 内全部展示且不渲染计数", () => {
    render(Harness, {
      props: { mode: "group", max: 2, texts: ["甲", "乙"] },
    });
    expect(document.querySelectorAll(".ax-avatar").length).toBe(2);
    expect(document.querySelector(".ax-avatar--more")).toBeNull();
  });

  it("size 注入未指定 size 的子头像", () => {
    render(Harness, {
      props: { mode: "group", groupSize: "lg", texts: ["甲", "乙"], sizes: [undefined, "sm"] },
    });
    const [a, b] = Array.from(document.querySelectorAll(".ax-avatar"));
    expect(a).toHaveClass("ax-avatar--lg");
    expect(b).toHaveClass("ax-avatar--sm");
  });
});
