import { createApp } from "vue";
import App from "./App.vue";
import { applyTheme, getTheme } from "../src/theme";
import "../src/styles/style.css";
import "../src/styles/themes/song-aesthetic.css";

applyTheme(getTheme());
createApp(App).mount("#app");
