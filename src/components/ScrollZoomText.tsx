import type { ElementType, ReactNode } from "react";
import useScrollProgress from "../hooks/useScrollProgress";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * Apple 风格滚动缩放文字
 * - 文字从 scale(0.6) + opacity(0) 随滚动放大到 scale(1) + opacity(1)
 * - 模拟苹果产品页的大标题滚动揭示效果
 * - 支持 fromSize / toSize 配置缩放范围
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
  const [ref, progress, inView] = useScrollProgress();
  const reduced = usePrefersReducedMotion();

  // 将 progress 映射到 0.2~0.7 区间（中间段）
  const t = Math.max(0, Math.min(1, (progress - 0.15) / 0.45));
  // 三次缓出
  const eased = 1 - Math.pow(1 - t, 3);

  const scale = reduced ? toScale : fromScale + (toScale - fromScale) * eased;
  const opacity = reduced ? endOpacity : startOpacity + (endOpacity - startOpacity) * eased;

  return (
    <Tag
      ref={ref}
      className={`scroll-zoom-text ${inView ? "is-in-view" : ""} ${className}`}
      style={{
        transform: `scale(${scale.toFixed(3)})`,
        opacity: opacity.toFixed(3),
      }}
    >
      {children}
    </Tag>
  );
}
