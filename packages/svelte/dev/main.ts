/**
 * 开发预览（playground）：`npm run dev` 后打开终端提示的地址（/dev/）。
 * 展示全部组件在宋代美学下的变体与状态，供人工对照 styles/song-aesthetic/style.md 抽测。
 */
import { mount } from "svelte";
import "../src/styles/style.css";
import "../src/styles/themes/song-aesthetic.css";
import App from "./App.svelte";
import { applyTheme, getTheme, THEME_ATTRIBUTE } from "../src/index";

// 初始主题直接用库的判断顺序（已设置 → 存储 → 系统偏好），不在 playground 里重复实现
document.documentElement.setAttribute(THEME_ATTRIBUTE, getTheme());
applyTheme(getTheme());

const app = mount(App, { target: document.getElementById("root")! });

export default app;
