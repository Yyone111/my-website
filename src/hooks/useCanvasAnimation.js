import { useEffect, useRef } from "react";

/**
 * 通用 Canvas 动画 hook
 * - 自动处理 DPR 适配与 resize
 * - 根据 visible / reduced 自动启停 rAF 循环
 * - reduced 模式下只绘制一帧静态画面
 *
 * @param {React.RefObject<HTMLCanvasElement>} canvasRef
 * @param {(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => void} draw
 * @param {{ reduced: boolean, visible: boolean }} options
 */
export default function useCanvasAnimation(canvasRef, draw, { reduced, visible }) {
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const loop = (time) => {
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

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [reduced, visible, canvasRef]);
}
