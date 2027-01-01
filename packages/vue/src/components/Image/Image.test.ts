import { render, screen, fireEvent } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Image from "./Image.vue";

describe("Image", () => {
  it("加载完成后显示图片与预览入口", async () => {
    render(Image, { props: { src: "/a.png", alt: "青瓷碗" } });
    const img = screen.getByAltText("青瓷碗");
    // 加载中无预览入口
    expect(screen.queryByRole("button", { name: "查看大图：青瓷碗" })).toBeNull();
    await fireEvent.load(img);
    expect(screen.getByRole("button", { name: "查看大图：青瓷碗" })).not.toBeNull();
  });

  it("失败占位可点击重试；重试后回到加载态", async () => {
    render(Image, { props: { src: "/broken.png", alt: "残卷" } });
    await fireEvent.error(screen.getByAltText("残卷"));
    const retry = screen.getByRole("button", { name: "加载失败，点击重试：残卷" });
    expect(screen.getByText("加载失败 · 点击重试")).not.toBeNull();
    await fireEvent.click(retry);
    // 回到加载态：图片重新挂载（key 变化），失败占位消失
    expect(screen.queryByText("加载失败 · 点击重试")).toBeNull();
    expect(screen.getByAltText("残卷")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "查看大图：残卷" })).toBeNull();
  });

  it("预览入口弹出 Modal，Esc 关闭", async () => {
    render(Image, { props: { src: "/a.png", alt: "青瓷碗" } });
    await fireEvent.load(screen.getByAltText("青瓷碗"));
    await fireEvent.click(screen.getByRole("button", { name: "查看大图：青瓷碗" }));
    expect(screen.getByRole("dialog")).not.toBeNull();
    expect(screen.getByText("预览")).not.toBeNull();
    await fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("preview=false 时不渲染预览入口", async () => {
    render(Image, { props: { src: "/a.png", alt: "朴素图", preview: false } });
    await fireEvent.load(screen.getByAltText("朴素图"));
    expect(screen.queryByRole("button", { name: "查看大图：朴素图" })).toBeNull();
  });
});
