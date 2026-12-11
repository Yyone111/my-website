import { useCallback, useEffect, useRef, useState } from "react";

interface ScrollProgressOptions {
  threshold?: number;
  clamp?: boolean;
}

/**
 * 追踪元素在视口中的滚动进度
 * - 返回 [ref, progress, inView]，progress 从 0（元素刚进入视口底部）到 1（元素完全离开视口顶部）
 * - 支持 clamp：超出范围时钳位到 0/1
 * - 使用 IntersectionObserver + scroll 事件，passive 监听
 */
export default function useScrollProgress({
  threshold = 0,
  clamp = true,
}: ScrollProgressOptions = {}) {
  const ref = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(false);

  const calc = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    // progress: 0 = 元素顶部刚接触视口底部, 1 = 元素顶部到达视口顶部
    const raw = (vh - rect.top) / (vh + rect.height);
    setProgress(clamp ? Math.max(0, Math.min(1, raw)) : raw);
  }, [clamp]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: [0, 0.1, 0.5, 0.9, 1] },
    );
    observer.observe(el);

    const onScroll = () => {
      if (ref.current) calc();
    };

    // 初始计算
    calc();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [calc]);

  return [ref, progress, inView] as const;
}
