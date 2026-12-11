import { useMemo } from "react";
import type { ReactNode, RefObject } from "react";
import useScrollProgress from "../hooks/useScrollProgress";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * Apple 风格滚动逐行揭示
 * - 文字按行拆分，每行随滚动进度依次从模糊+偏移中揭示
 * - 模拟苹果官网的"滚动读故事"效果
 * - 支持 children 为字符串（自动按换行拆分）或字符串数组
 */

interface ScrollTextRevealProps {
  children?: ReactNode;
  className?: string;
  lineHeight?: number;
}

export default function ScrollTextReveal({
  children,
  className = "",
  lineHeight = 1.6,
}: ScrollTextRevealProps) {
  const [ref, progress] = useScrollProgress({ clamp: true });
  const reduced = usePrefersReducedMotion();

  const lines = useMemo<ReactNode[]>(() => {
    if (Array.isArray(children)) return children as ReactNode[];
    return String(children).split("\n").filter(Boolean);
  }, [children]);

  const total = lines.length;

  return (
    <div
      ref={ref as RefObject<HTMLDivElement | null>}
      className={`scroll-text-reveal ${className}`}
    >
      {lines.map((line, i) => {
        // 每行在总进度中的揭示点
        const lineStart = i / total;
        const lineEnd = (i + 1) / total;
        const t = reduced
          ? 1
          : Math.max(
              0,
              Math.min(
                1,
                (progress - lineStart) / (lineEnd - lineStart + 0.15),
              ),
            );

        const blur = reduced ? 0 : (1 - t) * 6;
        const yOff = reduced ? 0 : (1 - t) * 16;

        return (
          <p
            key={i}
            className="scroll-text-reveal-line"
            style={{
              opacity: t.toFixed(3),
              filter: `blur(${blur.toFixed(1)}px)`,
              transform: `translateY(${yOff.toFixed(1)}px)`,
              lineHeight,
            }}
          >
            {line}
          </p>
        );
      })}
    </div>
  );
}
