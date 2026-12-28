import { useEffect, useRef } from "react";
import usePrefersReducedMotion from "./usePrefersReducedMotion";

/**
 * 卡片 3D 视差 hook（Holo Card 风格）
 * - 事件委托监听容器内的 .tilt-card，写入 --rx / --ry 倾角与 --gx / --gy 光斑坐标
 * - 性能优化：只处理当前指针所在的卡片（O(1)），不再每次遍历全部卡片
 * - 指针离开卡片后保留 EDGE 像素缓冲，超出后才回正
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
    let activeCard: HTMLElement | null = null;

    const reset = (el: HTMLElement) => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--gx", "50%");
      el.style.setProperty("--gy", "50%");
    };

    const apply = () => {
      const card = activeCard;
      if (!card) return;

      // 只读当前卡片的 rect（1 次），避免对全部卡片做布局读取
      const rect = card.getBoundingClientRect();
      const inRange =
        pointerX >= rect.left - EDGE &&
        pointerX <= rect.right + EDGE &&
        pointerY >= rect.top - EDGE &&
        pointerY <= rect.bottom + EDGE;

      if (!inRange) {
        reset(card);
        activeCard = null;
        return;
      }

      const dx = (pointerX - rect.left) / rect.width - 0.5;
      const dy = (pointerY - rect.top) / rect.height - 0.5;
      // dx / dy 取值 [-0.5, 0.5]，×2 归一化到 [-1, 1] 后再乘最大倾角
      card.style.setProperty("--rx", `${(-dy * 2 * MAX_TILT).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(dx * 2 * MAX_TILT).toFixed(2)}deg`);
      card.style.setProperty(
        "--gx",
        `${(((pointerX - rect.left) / rect.width) * 100).toFixed(1)}%`,
      );
      card.style.setProperty(
        "--gy",
        `${(((pointerY - rect.top) / rect.height) * 100).toFixed(1)}%`,
      );
    };

    const handleMove = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>(".tilt-card") ?? null;

      // 进入另一张卡片：重置旧卡片，切换 activeCard
      if (card !== activeCard) {
        if (activeCard) reset(activeCard);
        activeCard = card;
      }
      if (!activeCard) return;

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
      if (activeCard) {
        reset(activeCard);
        activeCard = null;
      }
    };

    container.addEventListener("pointermove", handleMove, { passive: true });
    container.addEventListener("pointerleave", handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", handleMove);
      container.removeEventListener("pointerleave", handleLeave);
      if (activeCard) reset(activeCard);
    };
  }, [active, reduced]);

  return containerRef;
}
