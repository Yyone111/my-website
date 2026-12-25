import { useCallback, useEffect, useRef } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import useVisibility from "../hooks/useVisibility";
import useCanvasAnimation from "../hooks/useCanvasAnimation";
import { subscribePointer } from "../lib/pointerTracker";
import type { PerformanceTier } from "../types";

/**
 * 轻量粒子星空背景（类星座连线效果）
 * - 纯 Canvas 实现，零依赖，尊重 prefers-reduced-motion
 * - 粒子缓慢漂移 + 近距连线，跟随鼠标轻微扰动
 * - 颜色通过 CSS 变量 --particle-rgb / --particle-alpha 控制，随暗色主题切换
 * - 页面不可见时自动暂停动画，节省 CPU
 * - 粒子数量按设备档位自适应：高端 70 / 中端 42
 * - 性能优化：连线按透明度分 3 档批量 stroke（每帧最多 3 次调用，替代逐条 stroke）
 * - 背景类动画限制在 30fps + DPR 上限 1.5，大幅降低像素填充成本
 */

interface ParticleFieldProps {
  className?: string;
  tier?: PerformanceTier;
}

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

interface Point {
  x: number;
  y: number;
}

interface ParticleColor {
  rgb: string;
  alpha: number;
}

const DENSITY = 20000;
const LINK_DIST = 110;
const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
// 三档连线透明度归一系数（近→远）
const BUCKET_FACTORS = [0.15, 0.5, 0.85];

// 复用的连线分桶数组（扁平存储 x1,y1,x2,y2），避免每帧分配对象
const segBuckets: number[][] = [[], [], []];

export default function ParticleField({
  className = "",
  tier = "high",
}: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useVisibility();
  const particlesRef = useRef<StarParticle[]>([]);
  const mouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const colorRef = useRef<ParticleColor>({ rgb: "74, 124, 255", alpha: 0.42 });

  // 按设备档位限制粒子上限，中端设备减半以降低每帧绘制成本
  const MAX_PARTICLES = tier === "high" ? 70 : 42;

  const readParticleColor = useCallback(() => {
    const style = window.getComputedStyle(document.documentElement);
    const rgb =
      style.getPropertyValue("--particle-rgb").trim() || "74, 124, 255";
    const alpha = parseFloat(style.getPropertyValue("--particle-alpha").trim());
    return { rgb, alpha: Number.isFinite(alpha) ? alpha : 0.42 };
  }, []);

  // 主题切换时更新颜色：监听 class/data-theme 变化，替代轮询造成的持续样式重算
  useEffect(() => {
    colorRef.current = readParticleColor();

    const observer = new MutationObserver(() => {
      colorRef.current = readParticleColor();
    });
    const options: MutationObserverInit = {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    };
    observer.observe(document.documentElement, options);
    observer.observe(document.body, options);

    return () => observer.disconnect();
  }, [readParticleColor]);

  // 鼠标扰动：改用全局共享指针追踪器，不再单独挂 pointermove
  useEffect(() => {
    return subscribePointer((state) => {
      if (state.active) {
        mouseRef.current.x = state.x;
        mouseRef.current.y = state.y;
      } else {
        mouseRef.current.x = -9999;
        mouseRef.current.y = -9999;
      }
    });
  }, []);

  const draw = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      time: number,
    ) => {
      ctx.clearRect(0, 0, width, height);

      // 初始化粒子（resize 后数量不匹配时重建）
      const count = Math.min(
        MAX_PARTICLES,
        Math.max(24, Math.floor((width * height) / DENSITY)),
      );
      if (particlesRef.current.length !== count) {
        particlesRef.current = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.6 + 0.6,
          phase: Math.random() * Math.PI * 2,
        }));
      }

      const { rgb, alpha } = colorRef.current;
      const mouse = mouseRef.current;
      const particles = particlesRef.current;

      // ---- 1. 更新并绘制粒子光点 ----
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        const dxm = mouse.x - p.x;
        const dym = mouse.y - p.y;
        const dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm > 0 && dm < 170) {
          p.x -= (dxm / dm) * 0.35;
          p.y -= (dym / dm) * 0.35;
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        const twinkle = 0.22 + 0.14 * Math.sin(time * 0.001 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${twinkle.toFixed(3)})`;
        ctx.fill();
      }

      // ---- 2. 连线分桶：把距离归一后按透明度分三档，合并路径 ----
      segBuckets[0].length = 0;
      segBuckets[1].length = 0;
      segBuckets[2].length = 0;

      const MAX_LINKS = 3;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        let links = 0;
        for (let j = i + 1; j < particles.length && links < MAX_LINKS; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DIST_SQ) {
            const factor = 1 - Math.sqrt(d2) / LINK_DIST;
            const bucket = factor < 0.33 ? 0 : factor < 0.66 ? 1 : 2;
            segBuckets[bucket].push(a.x, a.y, b.x, b.y);
            links += 1;
          }
        }
      }

      // ---- 3. 批量绘制：每档 1 次 beginPath + 1 次 stroke ----
      ctx.strokeStyle = `rgba(${rgb}, 1)`;
      ctx.lineWidth = 0.8;
      for (let bi = 0; bi < 3; bi += 1) {
        const segs = segBuckets[bi];
        if (segs.length === 0) continue;
        ctx.globalAlpha = BUCKET_FACTORS[bi] * alpha * 0.6;
        ctx.beginPath();
        for (let s = 0; s < segs.length; s += 4) {
          ctx.moveTo(segs[s], segs[s + 1]);
          ctx.lineTo(segs[s + 2], segs[s + 3]);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
    [MAX_PARTICLES],
  );

  // 背景类动画：30fps + DPR 1.5
  useCanvasAnimation(canvasRef, draw, {
    reduced,
    visible,
    fps: 30,
    maxDpr: 1.5,
  });

  return (
    <canvas
      ref={canvasRef}
      className={`particle-field ${className}`}
      aria-hidden="true"
    />
  );
}
