import { useCallback, useRef } from "react";
import useCanvasAnimation from "../hooks/useCanvasAnimation";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import useVisibility from "../hooks/useVisibility";

/**
 * 极光渐变背景
 * - 3 个缓慢漂移的彩色光斑，模拟极光效果
 * - 使用 Canvas 径向渐变 + 正弦运动
 * - 极低性能开销（只画 3 个渐变圆）
 * - 尊重 prefers-reduced-motion（静态一帧）
 */

interface AuroraBlob {
  r: number;
  hue: number;
  sat: number;
  light: number;
  speedX: number;
  speedY: number;
  phaseX: number;
  phaseY: number;
}

const BLOBS: AuroraBlob[] = [
  {
    r: 0.35,
    hue: 230,
    sat: 75,
    light: 65,
    speedX: 0.0003,
    speedY: 0.0002,
    phaseX: 0,
    phaseY: 1.2,
  },
  {
    r: 0.3,
    hue: 270,
    sat: 70,
    light: 60,
    speedX: 0.00025,
    speedY: 0.00035,
    phaseX: 2.1,
    phaseY: 0.5,
  },
  {
    r: 0.28,
    hue: 200,
    sat: 80,
    light: 70,
    speedX: 0.00035,
    speedY: 0.00015,
    phaseX: 4.0,
    phaseY: 3.0,
  },
];

export default function AuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useVisibility();

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = performance.now();

      for (const blob of BLOBS) {
        const cx = w * (0.3 + 0.4 * Math.sin(t * blob.speedX + blob.phaseX));
        const cy = h * (0.3 + 0.4 * Math.sin(t * blob.speedY + blob.phaseY));
        const radius = Math.min(w, h) * blob.r;

        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(
          0,
          `hsla(${blob.hue}, ${blob.sat}%, ${blob.light}%, 0.12)`,
        );
        gradient.addColorStop(
          0.5,
          `hsla(${blob.hue}, ${blob.sat}%, ${blob.light}%, 0.05)`,
        );
        gradient.addColorStop(
          1,
          `hsla(${blob.hue}, ${blob.sat}%, ${blob.light}%, 0)`,
        );

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    },
    [],
  );

  useCanvasAnimation(canvasRef, draw, { reduced, visible });

  return (
    <canvas ref={canvasRef} className="aurora-canvas" aria-hidden="true" />
  );
}
