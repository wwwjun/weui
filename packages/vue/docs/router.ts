/**
 * 文档站 hash 路由：模块级单例 ref。
 * 路径形如 "" | "quick-start" | "theming" | "components" | "components/<id>"
 */
import { ref } from "vue";

function parseHash(): string {
  const raw = window.location.hash.replace(/^#\/?/, "");
  return raw.replace(/\/+$/, "");
}

const path = ref(parseHash());

window.addEventListener("hashchange", () => {
  path.value = parseHash();
  // 路由切换回到页首
  window.scrollTo({ top: 0 });
});

export function useHashRoute() {
  return path;
}

export function navigate(to: string) {
  window.location.hash = to.startsWith("/") ? to : `/${to}`;
}
