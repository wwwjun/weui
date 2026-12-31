import { describe, expect, it } from "vitest";
import { cx } from "./utils";

describe("cx", () => {
  it("忽略假值、拼接字符串与对象形式", () => {
    expect(cx("ax-btn", false, null, undefined, "", { "is-active": true, "is-disabled": false })).toBe(
      "ax-btn is-active",
    );
  });

  it("无输入时返回空串", () => {
    expect(cx()).toBe("");
    expect(cx(false, { a: false })).toBe("");
  });
});
