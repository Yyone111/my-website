import { useEffect, useRef } from "react";
import usePrefersReducedMotion from "./usePrefersReducedMotion";

/**
 * 卡片 3D 视差 hook（Holo Card 风格）
 * - 事件委托监听容器内的 .tilt-card，写入 --rx / --ry 倾角与 --gx / --gy 光斑坐标
 * - 卡片会在筛选/路由切换后重建，所以每帧实时取 rect，不做缓存
 * - 尊重 prefers-reduced-motion：命中后不监听任何事件
 * - 返回 ref 应挂在稳定的容器上（例如 page-shell）
 */
export default function useTiltCards(active = true) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !active || reduced) return undefined;

    const MAX_TILT = 7; // 边缘处最大倾角（度）
    const EDGE = 28; // 鼠标离开卡片多远后回正
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let pending = false;

    const reset = (el: HTMLElement) => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--gx", "50%");
      el.style.setProperty("--gy", "50%");
    };

    const apply = () => {
      const cards = container.querySelectorAll<HTMLElement>(".tilt-card");
      // 先统一读，再统一写，避免样式写入触发重排后反复读取
      const rects = Array.from(cards, (el) => el.getBoundingClientRect());

      cards.forEach((el, index) => {
        const rect = rects[index];
        if (
          pointerX < rect.left - EDGE ||
          pointerX > rect.right + EDGE ||
          pointerY < rect.top - EDGE ||
          pointerY > rect.bottom + EDGE
        ) {
          reset(el);
          return;
        }
        const dx = (pointerX - rect.left) / rect.width - 0.5;
        const dy = (pointerY - rect.top) / rect.height - 0.5;
        // dx / dy 取值 [-0.5, 0.5]，×2 归一化到 [-1, 1] 后再乘最大倾角
        el.style.setProperty("--rx", `${(-dy * 2 * MAX_TILT).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(dx * 2 * MAX_TILT).toFixed(2)}deg`);
        el.style.setProperty(
          "--gx",
          `${(((pointerX - rect.left) / rect.width) * 100).toFixed(1)}%`,
        );
        el.style.setProperty(
          "--gy",
          `${(((pointerY - rect.top) / rect.height) * 100).toFixed(1)}%`,
        );
      });
    };

    const handleMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (pending) return;
      pending = true;
      rafId = requestAnimationFrame(() => {
        pending = false;
        apply();
      });
    };

    const handleLeave = () => {
      cancelAnimationFrame(rafId);
      pending = false;
      container.querySelectorAll<HTMLElement>(".tilt-card").forEach(reset);
    };

    container.addEventListener("pointermove", handleMove, { passive: true });
    container.addEventListener("pointerleave", handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", handleMove);
      container.removeEventListener("pointerleave", handleLeave);
    };
  }, [active, reduced]);

  return containerRef;
}
