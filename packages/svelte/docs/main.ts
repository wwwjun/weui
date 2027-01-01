import "../src/styles/style.css";
import "../src/styles/themes/song-aesthetic.css";
import "./docs.css";
import { mount } from "svelte";
import App from "./App.svelte";
import { THEME_ATTRIBUTE, getTheme } from "../src/index";

// 与 playground 相同的初始主题判断顺序
document.documentElement.setAttribute(THEME_ATTRIBUTE, getTheme());

const target = document.getElementById("root");
if (target) mount(App, { target });
