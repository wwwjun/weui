import { describe, expect, it } from "vitest";
import { buildPages, clampPage, ellipsisInfo, pageCount, pageRange } from "./pagination";

describe("Pagination 纯逻辑", () => {
  it("buildPages：不超过阈值全部平铺，超过后首尾 + 当前页左右两页常显", () => {
    expect(buildPages(1, 5, 7)).toEqual([1, 2, 3, 4, 5]);
    expect(buildPages(1, 20, 7)).toEqual([1, 2, 3, "ellipsis", 20]);
    expect(buildPages(10, 20, 7)).toEqual([1, "ellipsis", 8, 9, 10, 11, 12, "ellipsis", 20]);
  });

  it("pageCount / clampPage / pageRange", () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(95, 10)).toBe(10);
    expect(clampPage(0, 10)).toBe(1);
    expect(clampPage(99, 10)).toBe(10);
    expect(clampPage(-3, 0)).toBe(1);
    expect(pageRange(95, 1, 10)).toEqual([1, 10]);
    expect(pageRange(95, 10, 10)).toEqual([91, 95]);
  });

  it("ellipsisInfo：按间隙中点推导方向，可跳时给出 title / ariaLabel，越界退化为不可跳", () => {
    const tokens = buildPages(10, 20, 7); // [1, …, 8,9,10,11,12, …, 20]
    const left = ellipsisInfo(tokens, 1, 10, 20, 5);
    expect(left).toMatchObject({ side: "left", target: 5, back: 5, canJump: true, title: "前 5 页", ariaLabel: "向前 5 页" });
    const right = ellipsisInfo(tokens, 7, 10, 20, 5);
    expect(right).toMatchObject({ side: "right", target: 15, forward: 5, canJump: true, title: "后 5 页", ariaLabel: "向后 5 页" });

    const edgeTokens = buildPages(4, 20, 7);
    const edge = ellipsisInfo(edgeTokens, 1, 4, 20, 5);
    expect(edge.side).toBe("left");
    expect(edge.canJump).toBe(false);
    expect(edge.title).toBeNull();
    expect(edge.ariaLabel).toBeNull();
    // step <= 0 也不可跳
    expect(ellipsisInfo(tokens, 1, 10, 20, 0).canJump).toBe(false);
  });
});
