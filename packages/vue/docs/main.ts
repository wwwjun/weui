import { createApp } from "vue";
import "../src/styles/style.css";
import "../src/styles/themes/song-aesthetic.css";
import "./docs.css";
import App from "./App.vue";
import { THEME_ATTRIBUTE, getTheme } from "../src/index";
import { registerMeta } from "./registry";
import { componentsMeta } from "./content";

// 与 playground 相同的初始主题判断顺序
document.documentElement.setAttribute(THEME_ATTRIBUTE, getTheme());
registerMeta(componentsMeta);

createApp(App).mount("#root");
