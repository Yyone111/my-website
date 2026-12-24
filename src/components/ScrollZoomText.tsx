import { useCallback, useEffect, useRef } from "react";
import type { ElementType, ReactNode } from "react";
import useScrollProgress from "../hooks/useScrollProgress";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * Apple 风格滚动缩放文字
 * - 文字从 scale(0.6) + opacity(0) 随滚动放大到 scale(1) + opacity(1)
 * - 模拟苹果产品页的大标题滚动揭示效果
 * - 支持 fromSize / toSize 配置缩放范围
 * - 通过 onProgress 回调直接写 DOM，滚动时不触发 React re-render
 */

interface ScrollZoomTextProps {
  children?: ReactNode;
  className?: string;
  fromScale?: number;
  toScale?: number;
  startOpacity?: number;
  endOpacity?: number;
  as?: ElementType;
}

export default function ScrollZoomText({
  children,
  className = "",
  fromScale = 0.6,
  toScale = 1,
  startOpacity = 0,
  endOpacity = 1,
  as: Tag = "h2",
}: ScrollZoomTextProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const applyStyles = useCallback(
    (progress: number) => {
      const el = elRef.current;
      if (!el) return;
      const t = Math.max(0, Math.min(1, (progress - 0.15) / 0.45));
      const eased = 1 - Math.pow(1 - t, 3);
      const scale = reduced ? toScale : fromScale + (toScale - fromScale) * eased;
      const opacity = reduced ? endOpacity : startOpacity + (endOpacity - startOpacity) * eased;
      el.style.transform = `scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
    },
    [fromScale, toScale, startOpacity, endOpacity, reduced],
  );

  const [ref, inView] = useScrollProgress({ onProgress: applyStyles });

  // inView 变化时同步 DOM 样式，避免 re-render 间隙闪烁
  useEffect(() => {
    applyStyles(0);
  }, [inView, applyStyles]);

  return (
    <Tag
      ref={(el) => {
        elRef.current = el;
        ref.current = el;
      }}
      className={`scroll-zoom-text ${inView ? "is-in-view" : ""} ${className}`}
    >
      {children}
    </Tag>
  );
}
