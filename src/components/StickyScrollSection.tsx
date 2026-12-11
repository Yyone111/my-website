import { useRef } from "react";
import type { ReactNode } from "react";
import useScrollProgress from "../hooks/useScrollProgress";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * Apple 风格粘性滚动叙事区
 * - 外层容器高度撑开（height = children 数 × 视口高度）
 * - 内层 sticky 固定在视口
 * - 子面板根据滚动进度依次淡入/滑入
 * - 模拟苹果产品页的"滚动讲故事"效果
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
  const [scrollRef, progress] = useScrollProgress({ clamp: true });
  const reduced = usePrefersReducedMotion();

  const totalPanels = panels.length;
  // 每个面板的进度区间
  const panelProgress = panels.map((_, i) => {
    const start = i / totalPanels;
    const end = (i + 1) / totalPanels;
    const t = reduced
      ? 1
      : Math.max(0, Math.min(1, (progress - start) / (end - start)));
    return t;
  });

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
        {panels.map((panel, i) => {
          const t = panelProgress[i];
          const isActive = t > 0.3 && t < 1;
          const yOffset = reduced ? 0 : (1 - t) * 40;

          return (
            <div
              key={i}
              className={`sticky-scroll-panel ${isActive ? "is-active" : ""}`}
              style={{
                opacity: t.toFixed(3),
                transform: `translateY(${yOffset.toFixed(1)}px)`,
                visibility: t > 0.01 ? "visible" : "hidden",
              }}
            >
              {panel}
            </div>
          );
        })}
      </div>
    </div>
  );
}
