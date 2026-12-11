import { useCallback, useRef } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import useVisibility from "../hooks/useVisibility";
import useCanvasAnimation from "../hooks/useCanvasAnimation";

/**
 * 全站轻柔飘雪背景
 * - 纯 Canvas 实现，零依赖，尊重 prefers-reduced-motion
 * - 雪花自上而下缓慢飘落，带左右摇摆与自转，随深度有近大远小
 * - 颜色浅而柔，不会喧宾夺主；pointer-events 交由 CSS 置 none
 * - 页面不可见时自动暂停动画，节省 CPU
 */

interface SnowfallProps {
  className?: string;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  amp: number;
  speed: number;
  phase: number;
  spin: number;
  rot: number;
  alpha: number;
}

export default function Snowfall({ className = "" }: SnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useVisibility();
  const flakesRef = useRef<Snowflake[]>([]);

  const COUNT_DESKTOP = 72;
  const COUNT_MOBILE = 40;

  const makeFlake = useCallback(
    (initial: boolean, width: number, height: number): Snowflake => {
      const roll = Math.random();
      const depth =
        roll < 0.3
          ? 0.9 + Math.random() * 0.2
          : roll < 0.8
            ? 0.55 + Math.random() * 0.3
            : 0.35 + Math.random() * 0.15;
      return {
        x: Math.random() * (width + 80) - 40,
        y: initial ? Math.random() * height : -20 - Math.random() * 40,
        r: (1.9 + Math.random() * 3.1) * depth,
        vy: (0.35 + Math.random() * 0.55) * depth,
        amp: 12 + Math.random() * 24,
        speed: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        rot: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.5,
      };
    },
    [],
  );

  const draw = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      time: number,
    ) => {
      ctx.clearRect(0, 0, width, height);

      // 初始化雪花（resize 后首次 draw 或数量不匹配时）
      const count = width < 640 ? COUNT_MOBILE : COUNT_DESKTOP;
      if (flakesRef.current.length !== count) {
        flakesRef.current = Array.from({ length: count }, () =>
          makeFlake(true, width, height),
        );
      }

      const flakes = flakesRef.current;
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += f.speed;
        f.rot += f.spin;
        f.y += f.vy;
        f.x += Math.sin(f.phase) * 0.6;

        if (f.y > height + 20) {
          flakes[i] = makeFlake(false, width, height);
          continue;
        }
        if (f.x < -40) f.x = width + 40;
        if (f.x > width + 40) f.x = -40;

        drawSnowflake(ctx, f.x, f.y, f.r, f.rot, f.alpha);
      }

      ctx.globalAlpha = 1;
    },
    [makeFlake],
  );

  useCanvasAnimation(canvasRef, draw, { reduced, visible });

  return (
    <canvas
      ref={canvasRef}
      className={`snowfall-canvas ${className}`}
      aria-hidden="true"
    />
  );
}

// 画一片六角树枝状雪花
function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  // 淡蓝柔背景
  ctx.fillStyle = "rgba(130, 175, 235, 0.5)";
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 中心圆点
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
  ctx.fill();

  // 小雪花：简化为六角星
  if (size < 2.7) {
    ctx.lineWidth = size * 0.42;
    for (let k = 0; k < 6; k += 1) {
      const a = (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 中大雪花：六臂 + 侧向分叉
  ctx.lineWidth = size * 0.3;
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
    ctx.stroke();

    const branches = [0.42, 0.68];
    for (let t = 0; t < branches.length; t += 1) {
      const along = branches[t];
      const px = Math.cos(a) * size * along;
      const py = Math.sin(a) * size * along;
      const len = size * 0.34 * (1 - along + 0.35);
      const offA = a + 0.42;
      const offB = a - 0.42;
      for (const off of [offA, offB]) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(off) * len, py + Math.sin(off) * len);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
