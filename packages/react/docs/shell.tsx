import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Switch, applyTheme, getTheme } from "../src/index";
import { categories, componentMeta, allComponentIds } from "./registry";

function ThemeToggle() {
  const [dark, setDark] = useState(() => getTheme() === "dark");
  return (
    <Switch
      checked={dark}
      onChange={(e) => {
        setDark(e.target.checked);
        applyTheme(e.target.checked ? "dark" : "light");
      }}
    >
      深色
    </Switch>
  );
}

function Sidebar({ route }: { route: string }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      categories
        .map((cat) => ({
          ...cat,
          components: q
            ? cat.components.filter(
                (id) =>
                  id.toLowerCase().includes(q) ||
                  (componentMeta[id]?.subtitle ?? "").includes(query.trim()),
              )
            : cat.components,
        }))
        .filter((cat) => cat.components.length > 0),
    [q, query],
  );

  return (
    <nav className="doc-sidebar" aria-label="文档目录">
      <div className="doc-menu-search">
        <input
          type="search"
          placeholder="搜索组件…"
          aria-label="搜索组件"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <ul className="doc-menu">
        <li><a href="#/" className={route === "" ? "is-active" : ""}>介绍</a></li>
        <li><a href="#/quick-start" className={route === "quick-start" ? "is-active" : ""}>快速上手</a></li>
        <li><a href="#/theming" className={route === "theming" ? "is-active" : ""}>主题定制</a></li>
        <li><a href="#/components" className={route === "components" ? "is-active" : ""}>组件总览</a></li>
      </ul>
      {filtered.map((cat) => (
        <div key={cat.id}>
          <div className="doc-menu-group">
            <span className="doc-menu-group-title">{cat.title}</span>
          </div>
          <ul className="doc-menu">
            {cat.components.map((id) => {
              const meta = componentMeta[id];
              return (
                <li key={id}>
                  <a href={`#/components/${id}`} className={route === `components/${id}` ? "is-active" : ""}>
                    <span>{meta?.title || id}</span>
                    <span className="doc-menu-zh">{meta?.subtitle}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

const SITES = [
  { id: "hub", name: "生态总览", desc: "规范包与全部站点入口" },
  { id: "react", name: "WeUI React", desc: "React 组件库文档" },
  { id: "vue", name: "WeUI Vue", desc: "Vue 3 组件库文档" },
  { id: "svelte", name: "WeUI Svelte", desc: "Svelte 5 组件库文档" },
  { id: "core", name: "WeUI Core", desc: "核心层 · 13 个纯逻辑模块" },
  { id: "styles", name: "WeUI Styles", desc: "样式单一来源与实时预览" },
] as const;

type SiteId = (typeof SITES)[number]["id"];

/** 切换到其它站点；在三个组件库之间切换时保留当前路由（同一组件页 / 指南页） */
function siteHref(id: SiteId, current: SiteId, route: string) {
  if (id === "hub") return "../";
  if (id === current) return route ? `#/${route}` : "#/";
  const hash = route && (id === "react" || id === "vue" || id === "svelte") ? `#/${route}` : "";
  return `../${id}/${hash}`;
}

function SiteSwitcher({ route }: { route: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="doc-switcher" ref={rootRef}>
      <button
        type="button"
        className="doc-switcher-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="切换站点"
        onClick={() => setOpen((v) => !v)}
      >
        站点<span className="doc-switcher-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="doc-switcher-menu" role="menu" aria-label="切换站点">
          {SITES.map((site) => {
            const current = site.id === "react";
            return (
              <a
                key={site.id}
                role="menuitem"
                href={siteHref(site.id, "react", route)}
                className={`doc-switcher-item${current ? " is-current" : ""}`}
                aria-current={current ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="doc-switcher-name">
                  {site.name}
                  {current && <span className="doc-switcher-flag">当前</span>}
                </span>
                <span className="doc-switcher-desc">{site.desc}</span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DocShell({ route, children }: { route: string; children: ReactNode }) {
  return (
    <>
      <header className="doc-header">
        <a className="doc-logo" href="#/">
          WeUI React <small>宋代美学 · React 组件库</small>
        </a>
        <div className="doc-header-right">
          <SiteSwitcher route={route} />
          <a className="doc-github" href="https://github.com/wwwjun/weui" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <ThemeToggle />
        </div>
      </header>
      <div className="doc-body">
        <Sidebar route={route} />
        <main className="doc-main">
          <div className="doc-content">{children}</div>
        </main>
      </div>
    </>
  );
}

/** 组件页底部的上一页 / 下一页 */
export function PrevNext({ currentId }: { currentId: string }) {
  const index = allComponentIds.indexOf(currentId);
  if (index < 0) return null;
  const prev = index > 0 ? allComponentIds[index - 1] : null;
  const next = index < allComponentIds.length - 1 ? allComponentIds[index + 1] : null;
  const name = (id: string) => componentMeta[id]?.title || id;
  return (
    <div className="doc-prev-next">
      {prev ? <a href={`#/components/${prev}`}>← {name(prev)}</a> : <span />}
      {next ? (
        <a href={`#/components/${next}`} style={{ textAlign: "right" }}>
          {name(next)} →
        </a>
      ) : (
        <span />
      )}
    </div>
  );
}
