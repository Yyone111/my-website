import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 鼠标视差层
 * - 子元素根据 depth 属性产生不同幅度的位移
 * - 越深的层位移越大，产生 3D 深度感
 * - 使用 CSS transform + transition 实现平滑跟随
 */

interface MouseParallaxProps {
  children?: ReactNode;
  className?: string;
  intensity?: number;
}

export default function MouseParallax({
  children,
  className = "",
  intensity = 20,
}: MouseParallaxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reduced) return undefined;

    // 缓存视差层，避免每次 pointermove 都重新查询 DOM
    let layers: { node: HTMLElement; depth: number }[] = [];
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    // 缓存容器 rect，仅在滚动/缩放时刷新，避免每次指针移动都读取布局
    let rect = el.getBoundingClientRect();
    let rectRaf = 0;

    const refreshRect = () => {
      if (rectRaf) return;
      rectRaf = requestAnimationFrame(() => {
        rectRaf = 0;
        rect = el.getBoundingClientRect();
      });
    };

    const collect = () => {
      layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]")).map(
        (node) => ({
          node,
          depth: parseFloat(node.dataset.depth || "") || 0,
        }),
      );
    };

    // 在 rAF 内统一写入，避免每次 pointermove 触发布局读取
    const apply = () => {
      rafId = 0;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (pointerX - cx) / rect.width;
      const dy = (pointerY - cy) / rect.height;

      for (const { node, depth } of layers) {
        const moveX = dx * intensity * depth;
        const moveY = dy * intensity * depth;
        node.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0)`;
      }
    };

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      for (const { node } of layers) {
        node.style.transform = "translate3d(0, 0, 0)";
      }
    };

    // 子层是路由切换后渲染的，稍等一帧再收集
    const initTimer = window.setTimeout(collect, 60);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", refreshRect, { passive: true });
    window.addEventListener("resize", refreshRect, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(rectRaf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", refreshRect);
      window.removeEventListener("resize", refreshRect);
    };
  }, [reduced, intensity]);

  return (
    <div ref={containerRef} className={`mouse-parallax ${className}`}>
      {children}
    </div>
  );
}
