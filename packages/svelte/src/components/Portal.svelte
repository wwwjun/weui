<script module lang="ts">
  /**
   * 渲染目标附着：把所在元素整个搬进目标容器（缺省 document.body）。
   * 参数响应式：container 变化时重新挂载到新容器；卸载时移除元素。
   */
  export function portalTo(getContainer?: () => HTMLElement | null) {
    return (node: HTMLElement) => {
      let current: HTMLElement | null = null;
      const mount = () => {
        const target = getContainer?.() ?? document.body;
        if (target && target !== current) {
          current?.removeChild(node);
          target.appendChild(node);
          current = target;
        }
      };
      mount();
      // container 变化时 {@attach} 会销毁并重新运行本附着
      return () => {
        node.remove();
      };
    };
  }
</script>

<script lang="ts">
  /**
   * 渲染到 <body> 末尾；传 container 时渲染到该容器内（容器内定位模式）。
   * 实现：内容包在一个 display:contents 的包装层里，挂载后整个搬进目标容器；
   * 卸载时（或 {#if open} 收起时）随组件销毁移除。附着只在浏览器执行，SSR 时内容留在原位。
   */
  import type { Snippet } from "svelte";

  interface Props {
    children?: Snippet;
    /** 目标容器；缺省 document.body */
    container?: () => HTMLElement | null;
  }

  let { children, container }: Props = $props();
</script>

<div class="ax-portal" style="display: contents" {@attach portalTo(container)}>
  {@render children?.()}
</div>
