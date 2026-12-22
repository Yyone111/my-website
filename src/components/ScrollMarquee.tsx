import { useEffect, useRef } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 滚动跑马灯
 * - 文字带无限横向滚动，鼠标悬停时暂停
 * - 页面滚动速度会转成文字带的倾斜角度，停下来后自动回正
 * - 纯 transform 动画，不触发重排；尊重 prefers-reduced-motion
 */

interface ScrollMarqueeProps {
  items: string[];
  className?: string;
  duration?: number;
}

export default function ScrollMarquee({
  items,
  className = "",
  duration = 34,
}: ScrollMarqueeProps) {
  const skewRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;
    const el = skewRef.current;
    if (!el) return undefined;

    let raf = 0;
    let lastScroll = window.scrollY;
    let velocity = 0;
    let skew = 0;

    const tick = () => {
      // 滚动速度逐帧衰减，倾斜角平滑收敛到目标值
      velocity *= 0.86;
      const target = Math.max(-8, Math.min(8, velocity * 0.5));
      skew += (target - skew) * 0.2;
      el.style.setProperty("--marquee-skew", `${skew.toFixed(2)}deg`);

      if (Math.abs(velocity) > 0.2 || Math.abs(target - skew) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onScroll = () => {
      const next = window.scrollY;
      velocity += next - lastScroll;
      lastScroll = next;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  // 两组完全一致的内容，配合 translateX(-50%) 实现无缝循环
  const renderGroup = (prefix: string) => (
    <div className="scroll-marquee-group" aria-hidden="true" key={prefix}>
      {items.map((item) => (
        <span className="scroll-marquee-item" key={`${prefix}-${item}`}>
          {item}
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`scroll-marquee ${reduced ? "is-reduced" : ""} ${className}`}
      aria-hidden="true"
    >
      <div className="scroll-marquee-skew" ref={skewRef}>
        <div
          className="scroll-marquee-track"
          style={{ animationDuration: `${duration}s` }}
        >
          {renderGroup("a")}
          {renderGroup("b")}
        </div>
      </div>
    </div>
  );
}
