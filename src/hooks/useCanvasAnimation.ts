import { useEffect, useRef } from "react";
import type { RefObject } from "react";

type DrawFn = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => void;

interface CanvasAnimationOptions {
  reduced: boolean;
  visible: boolean;
}

/**
 * 通用 Canvas 动画 hook
 * - 自动处理 DPR 适配与 resize（150ms 防抖）
 * - 根据 visible / reduced 自动启停 rAF 循环
 * - reduced 模式下只绘制一帧静态画面
 */
export default function useCanvasAnimation(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  draw: DrawFn,
  { reduced, visible }: CanvasAnimationOptions,
) {
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let rafId = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    };

    const loop = (time: number) => {
      drawRef.current(ctx, width, height, time);
      if (visible && !reduced) {
        rafId = requestAnimationFrame(loop);
      }
    };

    resize();

    if (reduced) {
      drawRef.current(ctx, width, height, 0);
    } else {
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced, visible, canvasRef]);
}
