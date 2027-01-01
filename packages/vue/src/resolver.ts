/**
 * unplugin-vue-components 专用按需引入 resolver（零依赖，仅数据映射）。
 *
 * 用法（使用方的 vite.config.ts）：
 *   import Components from "unplugin-vue-components/vite";
 *   import { WeuiVueResolver } from "@weui-skill/vue/resolver";
 *
 *   plugins: [
 *     Components({ resolvers: [WeuiVueResolver()] }),
 *   ]
 *
 * 模板里写 <AxButton>（默认前缀 Ax，与 ax- 类名一致；同时接受不带前缀的裸名 <Button>）。
 * 命中组件后会返回 { name?, from, sideEffects } 契约：
 *   - from     指向按需 JS 入口 @weui-skill/vue/components/<Dir>（default 或具名导入）
 *   - sideEffects 指向该组件的按需样式模块 <Dir>/style（内部 import base.css、依赖
 *     组件的 style 模块与自身 css；走 JS 模块图，多组件同时按需引入时 bundler 自动去重，
 *     不会重复打包 base.css 与共享依赖）。importStyle: false 可关闭。
 *
 * 注意：主题取值仍需自行引入一份 @weui-skill/vue/themes/song-aesthetic.css（全项目一次即可）。
 */
import { RESOLVER_MAP } from "./resolver-map";

/** unplugin-vue-components ComponentInfo 契约（结构性兼容，不直接依赖其类型包） */
export interface ResolverResult {
  /** 具名导入的绑定名；缺省表示 default 导入 */
  name?: string;
  /** 模块路径 */
  from: string;
  /** 需要一并引入的副作用模块（按需样式模块 style.js，内部拉起 css 依赖图） */
  sideEffects?: string;
}

export interface WeuiVueResolverOptions {
  /** 组件名前缀，默认 "Ax"：<AxButton> 与裸名 <Button> 都能匹配；置空字符串则只按裸名匹配 */
  prefix?: string;
  /** 是否附带按需样式，默认 true */
  importStyle?: boolean;
}

export function WeuiVueResolver(options: WeuiVueResolverOptions = {}) {
  const { prefix = "Ax", importStyle = true } = options;
  return (rawName: string): ResolverResult | undefined => {
    const name = prefix && rawName.startsWith(prefix) ? rawName.slice(prefix.length) : rawName;
    const entry = RESOLVER_MAP[name];
    if (!entry) return undefined;
    return {
      ...(entry.importedName ? { name: entry.importedName } : null),
      from: `@weui-skill/vue/components/${entry.dir}`,
      sideEffects: importStyle ? `@weui-skill/vue/components/${entry.dir}/style` : undefined,
    };
  };
}
