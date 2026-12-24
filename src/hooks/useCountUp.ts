import { useCallback, useEffect, useRef, useState } from "react";

interface UseCountUpOptions {
  /** 目标数值 */
  end: number;
  /** 起始数值，默认 0 */
  start?: number;
  /** 动画时长（毫秒），默认 1200 */
  duration?: number;
  /** 是否启用，通常由 IntersectionObserver 控制 */
  enabled?: boolean;
  /** 缓动函数，默认 easeOutExpo */
  easing?: (t: number) => number;
  /** 格式化函数，用于添加千分位、单位等 */
  formatter?: (value: number) => string;
}

interface UseCountUpResult {
  /** 当前显示值（已格式化） */
  displayValue: string;
  /** 当前原始数值 */
  value: number;
  /** 动画是否完成 */
  isComplete: boolean;
}

// 缓动函数集合
const easings = {
  easeOutExpo: (t: number): number => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  easeOutCubic: (t: number): number => 1 - Math.pow(1 - t, 3),
  easeInOutQuad: (t: number): number =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  easeOutBack: (t: number): number => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

/**
 * 数字滚动动画 Hook
 * - 从 start 平滑过渡到 end
 * - 支持多种缓动函数
 * - 使用 requestAnimationFrame 保证流畅
 * - 支持格式化输出（千分位、单位等）
 */
export default function useCountUp({
  end,
  start = 0,
  duration = 1200,
  enabled = true,
  easing = easings.easeOutExpo,
  formatter,
}: UseCountUpOptions): UseCountUpResult {
  const [value, setValue] = useState(start);
  const [isComplete, setIsComplete] = useState(false);
  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const defaultFormatter = useCallback((v: number) => {
    return Math.round(v).toLocaleString();
  }, []);

  const formatFn = formatter || defaultFormatter;
  const displayValue = formatFn(value);

  useEffect(() => {
    if (!enabled) {
      setValue(start);
      setIsComplete(false);
      return;
    }

    // 如果 start 和 end 相同，直接完成
    if (start === end) {
      setValue(end);
      setIsComplete(true);
      return;
    }

    let rafId: number;
    let startTime: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easing(progress);

      const currentValue = start + (end - start) * easedProgress;
      setValue(currentValue);

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setValue(end);
        setIsComplete(true);
      }
    };

    // 延迟一帧启动，确保 DOM 已渲染
    rafId = requestAnimationFrame((ts) => {
      startTime = ts;
      animate(ts);
    });

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [start, end, duration, enabled, easing]);

  return { displayValue, value, isComplete };
}

// 导出缓动函数供外部使用
export { easings };
