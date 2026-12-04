import { useEffect, useRef } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 鼠标视差层
 * - 子元素根据 depth 属性产生不同幅度的位移
 * - 越深的层位移越大，产生 3D 深度感
 * - 使用 CSS transform + transition 实现平滑跟随
 */
export default function MouseParallax({
  children,
  className = "",
  intensity = 20,
}) {
  const containerRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reduced) return;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;

      // 遍历子元素，按 data-depth 属性施加位移
      const layers = el.querySelectorAll("[data-depth]");
      layers.forEach((layer) => {
        const depth = parseFloat(layer.dataset.depth) || 0;
        const moveX = dx * intensity * depth;
        const moveY = dy * intensity * depth;
        layer.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0)`;
      });
    };

    const onLeave = () => {
      const layers = el.querySelectorAll("[data-depth]");
      layers.forEach((layer) => {
        layer.style.transform = "translate3d(0, 0, 0)";
      });
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("mouseleave", onLeave);

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [reduced, intensity]);

  return (
    <div ref={containerRef} className={`mouse-parallax ${className}`}>
      {children}
    </div>
  );
}
