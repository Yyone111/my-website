import { useCallback, useEffect, useRef, useState } from "react";

interface ScrollProgressOptions {
  threshold?: number;
  clamp?: boolean;
  /** 每帧回调，直接写 DOM 避免 React re-render */
  onProgress?: (progress: number) => void;
}

/**
 * 追踪元素在视口中的滚动进度
 * - 回调模式：传入 onProgress，每帧通过 rAF 直接写 DOM，不触发 re-render
 * - inView 仍为 state，用于 CSS class 切换（仅进出视口各触发一次）
 * - 使用 IntersectionObserver + scroll 事件，passive 监听
 */
export default function useScrollProgress({
  threshold = 0,
  clamp = true,
  onProgress,
}: ScrollProgressOptions = {}) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const progressRef = useRef(0);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const calc = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const raw = (vh - rect.top) / (vh + rect.height);
    progressRef.current = clamp ? Math.max(0, Math.min(1, raw)) : raw;
    onProgressRef.current?.(progressRef.current);
  }, [clamp]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: [0, 0.1, 0.5, 0.9, 1] },
    );
    observer.observe(el);

    let rafPending = false;
    const scheduleUpdate = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          calc();
        });
      }
    };

    calc();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [calc]);

  return [ref, inView, progressRef] as const;
}
