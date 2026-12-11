import { useCallback, useEffect, useRef } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import useVisibility from "../hooks/useVisibility";
import useCanvasAnimation from "../hooks/useCanvasAnimation";
import type { PerformanceTier } from "../types";

/**
 * 轻量粒子星空背景（类星座连线效果）
 * - 纯 Canvas 实现，零依赖，尊重 prefers-reduced-motion
 * - 粒子缓慢漂移 + 近距连线，跟随鼠标轻微扰动
 * - 颜色通过 CSS 变量 --particle-rgb / --particle-alpha 控制，随暗色主题切换
 * - 页面不可见时自动暂停动画，节省 CPU
 * - 粒子数量按设备档位自适应：高端 70 / 中端 42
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

  const DENSITY = 20000;
  const LINK_DIST = 110;
  // 按设备档位限制粒子上限，中端设备减半以降低每帧绘制成本
  const MAX_PARTICLES = tier === "high" ? 70 : 42;

  const readParticleColor = useCallback(() => {
    const style = window.getComputedStyle(document.documentElement);
    const rgb =
      style.getPropertyValue("--particle-rgb").trim() || "74, 124, 255";
    const alpha = parseFloat(style.getPropertyValue("--particle-alpha").trim());
    return { rgb, alpha: Number.isFinite(alpha) ? alpha : 0.42 };
  }, []);

  // 主题切换时更新颜色：监听 class/data-theme 变化，替代每 1.2s 轮询造成的持续样式重算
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

  // 鼠标扰动监听
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const handleLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerleave", handleLeave);
    };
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
        ctx.fillStyle = `rgba(${rgb}, ${twinkle})`;
        ctx.fill();
      }

      // 连线（优化：限制每个粒子的连线数）
      ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.5})`;
      ctx.lineWidth = 0.8;
      const maxLinksPerParticle = 3;
      for (let i = 0; i < particles.length; i += 1) {
        let links = 0;
        for (
          let j = i + 1;
          j < particles.length && links < maxLinksPerParticle;
          j += 1
        ) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.globalAlpha = (1 - dist / LINK_DIST) * alpha * 0.6;
            ctx.stroke();
            links++;
          }
        }
      }
      ctx.globalAlpha = 1;
    },
    [MAX_PARTICLES],
  );

  useCanvasAnimation(canvasRef, draw, { reduced, visible });

  return (
    <canvas
      ref={canvasRef}
      className={`particle-field ${className}`}
      aria-hidden="true"
    />
  );
}
