/** hash 路由的纯函数部分；响应式状态在 App.svelte 里用 runes 维护 */

/** "" | "quick-start" | "theming" | "components" | "components/<id>" */
export function parseHash(): string {
  const raw = window.location.hash.replace(/^#\/?/, "");
  return raw.replace(/\/+$/, "");
}

export function navigate(to: string) {
  window.location.hash = to.startsWith("/") ? to : `/${to}`;
}
