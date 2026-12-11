import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

/**
 * 滚动触发动画组件
 * - 子元素进入视口时触发 reveal 动画
 * - 支持逐字揭示（mode="chars"）或整体上浮（mode="fade"）
 * - 可配置延迟、阈值、触发一次后保持
 */

interface ScrollRevealProps {
  children?: ReactNode;
  mode?: "fade" | "chars";
  delay?: number;
  threshold?: number;
  className?: string;
  staggerMs?: number;
}

export default function ScrollReveal({
  children,
  mode = "fade",
  delay = 0,
  threshold = 0.2,
  className = "",
  staggerMs = 40,
}: ScrollRevealProps) {
  const ref = useRef<any>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  if (mode === "chars") {
    const text = typeof children === "string" ? children : "";
    return (
      <span ref={ref} className={`scroll-reveal-chars ${className}`}>
        {text.split("").map((char, i) => (
          <span
            key={i}
            className="scroll-reveal-char"
            style={
              {
                "--char-delay": revealed
                  ? `${delay + i * staggerMs}ms`
                  : "0ms",
                animationPlayState: revealed ? "running" : "paused",
              } as CSSProperties
            }
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    );
  }

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${revealed ? "is-revealed" : ""} ${className}`}
      style={
        {
          "--reveal-delay": `${delay}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
