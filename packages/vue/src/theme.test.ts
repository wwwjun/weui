import { afterEach, describe, expect, it } from "vitest";
import { applyTheme, getTheme, themeInitScript, THEME_ATTRIBUTE, THEME_STORAGE_KEY } from "./theme";

afterEach(() => {
  document.documentElement.removeAttribute(THEME_ATTRIBUTE);
  localStorage.clear();
});

describe("theme", () => {
  it("applyTheme 设置 data-theme 并写入 localStorage", () => {
    applyTheme("dark");
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("persist=false 时只改属性不写存储", () => {
    applyTheme("light", { persist: false });
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("getTheme 优先读已设置的属性", () => {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, "light");
    expect(getTheme()).toBe("light");
  });

  it("getTheme 其次读存储，最后回退系统偏好", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(getTheme()).toBe("dark");
    localStorage.removeItem(THEME_STORAGE_KEY);
    // jsdom 默认 prefers-color-scheme: light
    expect(getTheme()).toBe("light");
  });

  it("themeInitScript：内联脚本在首帧前设置 data-theme", () => {
    localStorage.setItem("custom-key", "dark");
    const script = document.createElement("script");
    script.textContent = themeInitScript("custom-key");
    document.head.appendChild(script);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    script.remove();
    document.documentElement.removeAttribute(THEME_ATTRIBUTE);
  });
});
