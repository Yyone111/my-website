import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { scheduleAnimation } from "../lib/animationScheduler";

type DrawFn = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => void;

interface CanvasAnimationOptions {
  reduced: boolean;
  visible: boolean;
  /** 帧率上限：0/60 = 每帧，30 = 背景类动画降到 30fps 省一半绘制 */
  fps?: number;
  /** DPR 上限：默认 2；柔和背景内容用 1.5 可省约 44% 像素填充 */
  maxDpr?: number;
}

/**
 * 通用 Canvas 动画 hook
 * - 接入全局统一 rAF 调度器，多个 Canvas 共享同一个循环
 * - 支持 fps 限制与 DPR 上限控制绘制成本
 * - 自动处理 resize（150ms 防抖）
 * - visible 变化通过 ref 传递，不重建 canvas（避免切 tab 回来闪烁）
 * - reduced 模式下只绘制一帧静态画面
 */
export default function useCanvasAnimation(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  draw: DrawFn,
  { reduced, visible, fps = 60, maxDpr = 2 }: CanvasAnimationOptions,
) {
  const drawRef = useRef(draw);
  drawRef.current = draw;

  // visible 用 ref 传入，effect 不依赖它，避免切换标签页时重建 canvas
  const visibleRef = useRef(visible);
  visibleRef.current = visible;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const ratio = Math.min(window.devicePixelRatio || 1, maxDpr);
    let width = 0;
    let height = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        // reduced 模式没有持续循环，resize 后需要手动重绘一帧
        if (reduced) {
          drawRef.current(ctx, width, height, 0);
        }
      }, 150);
    };

    resize();
    window.addEventListener("resize", onResize);

    let stop: (() => void) | null = null;

    if (reduced) {
      // 静态一帧，不注册循环
      drawRef.current(ctx, width, height, 0);
    } else {
      stop = scheduleAnimation(
        (time) => {
          if (!visibleRef.current) return;
          drawRef.current(ctx, width, height, time);
        },
        { fps },
      );
    }

    return () => {
      stop?.();
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced, canvasRef, fps, maxDpr]);
}
