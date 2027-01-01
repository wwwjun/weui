// 首帧渲染前设置 data-theme，避免主题闪烁；与 src/theme.ts 的 themeInitScript 同源
import { themeInitScript } from "../src/theme";

const script = document.createElement("script");
script.textContent = themeInitScript();
document.head.appendChild(script);
