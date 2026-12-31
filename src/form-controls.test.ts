import { describe, expect, it } from "vitest";
import { buildTimeColumns, normalizeTime, timeParts } from "./time-picker";
import { clampNumber, numberBounds } from "./input-number";
import { resolveFieldA11y } from "./field";

describe("TimePicker 纯逻辑", () => {
  it("normalizeTime：接受 1~2 位时分并补零，非法返回 null", () => {
    expect(normalizeTime("9:5")).toBe("09:05");
    expect(normalizeTime(" 23:59 ")).toBe("23:59");
    expect(normalizeTime("24:00")).toBeNull();
    expect(normalizeTime("12:60")).toBeNull();
    expect(normalizeTime("abc")).toBeNull();
  });

  it("buildTimeColumns / timeParts", () => {
    const cols = buildTimeColumns(15);
    expect(cols.hours).toHaveLength(24);
    expect(cols.hours[0]).toBe("00");
    expect(cols.hours[23]).toBe("23");
    expect(cols.minutes).toEqual(["00", "15", "30", "45"]);
    expect(timeParts("09:05")).toEqual({ hour: "09", minute: "05" });
    expect(timeParts("")).toEqual({ hour: "", minute: "00" });
    expect(timeParts("8")).toEqual({ hour: "8", minute: "00" });
  });
});

describe("InputNumber 纯逻辑", () => {
  it("clampNumber：夹取边界并按精度取整", () => {
    expect(clampNumber(5, { min: 0, max: 10, precision: 0 })).toBe(5);
    expect(clampNumber(-1, { min: 0, max: 10 })).toBe(0);
    expect(clampNumber(11, { min: 0, max: 10 })).toBe(10);
    expect(clampNumber(1.234, { precision: 2 })).toBe(1.23);
    expect(clampNumber(1.235, { precision: 2 })).toBe(1.24);
    expect(clampNumber(3.6)).toBe(4);
  });

  it("numberBounds：到达边界判定，undefined 不算到边界", () => {
    expect(numberBounds(0, 0, 10)).toEqual({ atMin: true, atMax: false });
    expect(numberBounds(10, 0, 10)).toEqual({ atMin: false, atMax: true });
    expect(numberBounds(undefined, 0, 10)).toEqual({ atMin: false, atMax: false });
    expect(numberBounds(5, undefined, undefined)).toEqual({ atMin: false, atMax: false });
  });
});

describe("Field 纯逻辑", () => {
  const ids = { helperId: "h", errorId: "e", countId: "c" };

  it("resolveFieldA11y：错误优先，无错误挂帮助，超限追加计数，额外 describedby 保留在末尾", () => {
    expect(
      resolveFieldA11y({ ...ids, hasError: false, hasHelperText: true, over: false }),
    ).toEqual({ ...ids, invalid: false, describedBy: "h" });
    expect(
      resolveFieldA11y({ ...ids, hasError: true, hasHelperText: true, over: true, extraDescribedBy: "x" }),
    ).toEqual({ ...ids, invalid: true, describedBy: "e c x" });
    const none = resolveFieldA11y({ ...ids, hasError: false, hasHelperText: false, over: false });
    expect(none.invalid).toBe(false);
    expect(none.describedBy).toBeUndefined();
  });
});
