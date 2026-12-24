import { useCallback, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import useScrollProgress from "../hooks/useScrollProgress";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * Apple 风格粘性滚动叙事区
 * - 外层容器高度撑开（height = children 数 × 视口高度）
 * - 内层 sticky 固定在视口
 * - 子面板根据滚动进度依次淡入/滑入
 * - 模拟苹果产品页的"滚动讲故事"效果
 * - 通过 onProgress 回调直接写 DOM，滚动时不触发 React re-render
 */

interface StickyScrollSectionProps {
  panels: ReactNode[];
  className?: string;
  heightPerPanel?: number;
}

export default function StickyScrollSection({
  panels,
  className = "",
  heightPerPanel = 80, // vh
}: StickyScrollSectionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const totalPanels = panels.length;

  const applyStyles = useCallback(
    (progress: number) => {
      const el = containerRef.current;
      if (!el) return;
      const panelEls = el.querySelectorAll<HTMLElement>(".sticky-scroll-panel");
      panelEls.forEach((panelEl, i) => {
        const start = i / totalPanels;
        const end = (i + 1) / totalPanels;
        const t = reduced
          ? 1
          : Math.max(0, Math.min(1, (progress - start) / (end - start)));
        const isActive = t > 0.3 && t < 1;
        const yOffset = reduced ? 0 : (1 - t) * 40;
        panelEl.style.opacity = t.toFixed(3);
        panelEl.style.transform = `translateY(${yOffset.toFixed(1)}px)`;
        panelEl.style.visibility = t > 0.01 ? "visible" : "hidden";
        panelEl.classList.toggle("is-active", isActive);
      });
    },
    [totalPanels, reduced],
  );

  const [scrollRef, inView] = useScrollProgress({ onProgress: applyStyles });

  useEffect(() => {
    applyStyles(0);
  }, [inView, applyStyles]);

  return (
    <div
      ref={(el) => {
        containerRef.current = el;
        scrollRef.current = el;
      }}
      className={`sticky-scroll-section ${className}`}
      style={{
        height: `${totalPanels * heightPerPanel}vh`,
      }}
    >
      <div className="sticky-scroll-inner">
        {panels.map((panel, i) => (
          <div key={i} className="sticky-scroll-panel">
            {panel}
          </div>
        ))}
      </div>
    </div>
  );
}
