import { useCallback, useEffect, useRef } from "react";
import useCanvasAnimation from "../hooks/useCanvasAnimation";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import useVisibility from "../hooks/useVisibility";

/**
 * 光标追踪光晕 + 拖尾粒子
 * - 鼠标周围绘制柔和径向渐变光晕
 * - 移动时产生拖尾粒子，粒子带颜色渐变 + 淡出 + 缩小
 * - 点击时产生爆发粒子环
 * - 尊重 prefers-reduced-motion
 */

interface GlowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  hue: number;
}

interface MouseState {
  x: number;
  y: number;
  active: boolean;
}

const TRAIL_MAX = 18;
const BURST_COUNT = 8;

function makeTrail(x: number, y: number): GlowParticle {
  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 1.2 - 0.4,
    life: 1,
    decay: 0.018 + Math.random() * 0.014,
    size: 2.5 + Math.random() * 3,
    hue: 220 + Math.random() * 60,
  };
}

function makeBurst(x: number, y: number): GlowParticle {
  const angle = Math.random() * Math.PI * 2;
  const speed = 1.5 + Math.random() * 3;
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 1,
    decay: 0.022 + Math.random() * 0.01,
    size: 2 + Math.random() * 2.5,
    hue: 200 + Math.random() * 80,
  };
}

export default function CursorGlow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useVisibility();
  const mouseRef = useRef<MouseState>({ x: -200, y: -200, active: false });
  const trailRef = useRef<GlowParticle[]>([]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      ctx.clearRect(0, 0, w, h);
      const { x, y, active } = mouseRef.current;
      const trail = trailRef.current;

      // 更新粒子
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.02; // 微重力
        p.life -= p.decay;
        if (p.life <= 0) {
          trail.splice(i, 1);
        }
      }

      // 绘制拖尾粒子
      for (const p of trail) {
        const alpha = p.life * 0.6;
        const size = p.size * p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${alpha})`;
        ctx.fill();
      }

      // 绘制光标光晕
      if (active) {
        const glowRadius = 120;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
        gradient.addColorStop(0, "hsla(230, 80%, 70%, 0.12)");
        gradient.addColorStop(0.3, "hsla(260, 70%, 65%, 0.06)");
        gradient.addColorStop(1, "hsla(260, 70%, 65%, 0)");
        ctx.beginPath();
        ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // 内核亮点
        const core = ctx.createRadialGradient(x, y, 0, x, y, 18);
        core.addColorStop(0, "hsla(220, 90%, 85%, 0.25)");
        core.addColorStop(1, "hsla(220, 90%, 85%, 0)");
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fillStyle = core;
        ctx.fill();
      }
    },
    [],
  );

  useCanvasAnimation(canvasRef, draw, { reduced, visible });

  // 鼠标追踪 + 拖尾生成
  useEffect(() => {
    if (reduced) return;

    let lastTrailTime = 0;
    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;

      const now = performance.now();
      if (now - lastTrailTime > 40) {
        lastTrailTime = now;
        const trail = trailRef.current;
        trail.push(makeTrail(e.clientX, e.clientY));
        if (trail.length > TRAIL_MAX) trail.shift();
      }
    };

    const onClick = (e: MouseEvent) => {
      const trail = trailRef.current;
      for (let i = 0; i < BURST_COUNT; i++) {
        trail.push(makeBurst(e.clientX, e.clientY));
      }
      // 限制总量
      while (trail.length > TRAIL_MAX + BURST_COUNT) trail.shift();
    };

    const onLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onClick);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas ref={canvasRef} className="cursor-glow-canvas" aria-hidden="true" />
  );
}
