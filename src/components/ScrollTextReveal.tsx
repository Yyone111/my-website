import { useCallback, useEffect, useMemo, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import useScrollProgress from "../hooks/useScrollProgress";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * Apple 风格滚动逐行揭示
 * - 文字按行拆分，每行随滚动进度依次从模糊+偏移中揭示
 * - 模拟苹果官网的"滚动读故事"效果
 * - 支持 children 为字符串（自动按换行拆分）或字符串数组
 * - 通过 onProgress 回调直接写 DOM，滚动时不触发 React re-render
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
  const elRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const lines = useMemo<ReactNode[]>(() => {
    if (Array.isArray(children)) return children as ReactNode[];
    return String(children).split("\n").filter(Boolean);
  }, [children]);

  const total = lines.length;

  const applyStyles = useCallback(
    (progress: number) => {
      const el = elRef.current;
      if (!el) return;
      const lineEls = el.querySelectorAll<HTMLElement>(".scroll-text-reveal-line");
      lineEls.forEach((lineEl, i) => {
        const lineStart = i / total;
        const lineEnd = (i + 1) / total;
        const t = reduced
          ? 1
          : Math.max(0, Math.min(1, (progress - lineStart) / (lineEnd - lineStart + 0.15)));
        const blur = reduced ? 0 : (1 - t) * 4;
        const yOff = reduced ? 0 : (1 - t) * 16;
        lineEl.style.opacity = t.toFixed(3);
        // blur 极小时直接置 none，避免为几乎不可见的模糊强制创建合成层
        lineEl.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none";
        lineEl.style.transform = `translateY(${yOff.toFixed(1)}px)`;
      });
    },
    [total, reduced],
  );

  const [ref, inView] = useScrollProgress({ onProgress: applyStyles });

  // inView 变化时同步 DOM 样式
  useEffect(() => {
    applyStyles(0);
  }, [inView, applyStyles]);

  return (
    <div
      ref={(el) => {
        elRef.current = el;
        (ref as RefObject<HTMLDivElement | null>).current = el;
      }}
      className={`scroll-text-reveal ${className}`}
    >
      {lines.map((line, i) => (
        <p key={i} className="scroll-text-reveal-line" style={{ lineHeight }}>
          {line}
        </p>
      ))}
    </div>
  );
}
