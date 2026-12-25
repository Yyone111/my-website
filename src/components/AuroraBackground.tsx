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
 * - 性能优化：每个光斑的径向渐变预渲染为离屏 sprite，每帧 drawImage 替代 createRadialGradient
 * - 背景类动画限制在 30fps + DPR 上限 1.5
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

const SPRITE_SIZE = 256;

// 每个光斑的离屏渐变 sprite（惰性创建，避免每帧创建渐变对象）
let blobSprites: HTMLCanvasElement[] | null = null;

function buildBlobSprites(): HTMLCanvasElement[] {
  if (blobSprites) return blobSprites;
  blobSprites = BLOBS.map((blob) => {
    const canvas = document.createElement("canvas");
    canvas.width = SPRITE_SIZE;
    canvas.height = SPRITE_SIZE;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const half = SPRITE_SIZE / 2;
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(
        0,
        `hsla(${blob.hue}, ${blob.sat}%, ${blob.light}%, 0.12)`,
      );
      grad.addColorStop(
        0.5,
        `hsla(${blob.hue}, ${blob.sat}%, ${blob.light}%, 0.05)`,
      );
      grad.addColorStop(
        1,
        `hsla(${blob.hue}, ${blob.sat}%, ${blob.light}%, 0)`,
      );
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    }
    return canvas;
  });
  return blobSprites;
}

export default function AuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useVisibility();

  const draw = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      time: number,
    ) => {
      ctx.clearRect(0, 0, w, h);
      const sprites = buildBlobSprites();
      const minSide = Math.min(w, h);

      for (let i = 0; i < BLOBS.length; i += 1) {
        const blob = BLOBS[i];
        const cx = w * (0.3 + 0.4 * Math.sin(time * blob.speedX + blob.phaseX));
        const cy = h * (0.3 + 0.4 * Math.sin(time * blob.speedY + blob.phaseY));
        const radius = minSide * blob.r;

        ctx.drawImage(
          sprites[i],
          cx - radius,
          cy - radius,
          radius * 2,
          radius * 2,
        );
      }
    },
    [],
  );

  // 背景类动画：30fps + DPR 1.5
  useCanvasAnimation(canvasRef, draw, {
    reduced,
    visible,
    fps: 30,
    maxDpr: 1.5,
  });

  return (
    <canvas ref={canvasRef} className="aurora-canvas" aria-hidden="true" />
  );
}
