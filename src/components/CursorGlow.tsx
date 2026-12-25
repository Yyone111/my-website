import { useCallback, useEffect, useRef } from "react";
import useCanvasAnimation from "../hooks/useCanvasAnimation";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import useVisibility from "../hooks/useVisibility";
import { subscribePointer } from "../lib/pointerTracker";

/**
 * 光标追踪光晕 + 拖尾粒子
 * - 鼠标周围绘制柔和径向渐变光晕
 * - 移动时产生拖尾粒子，粒子带颜色渐变 + 淡出 + 缩小
 * - 点击时产生爆发粒子环
 * - 尊重 prefers-reduced-motion
 * - 性能优化：光晕渐变预渲染为离屏 sprite，每帧 drawImage 替代 createRadialGradient
 * - 使用全局共享指针追踪器，不再单独挂 pointermove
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
const GLOW_RADIUS = 120;
const CORE_RADIUS = 18;

// 离屏预渲染的光晕 sprite（惰性创建，避免每帧创建渐变对象）
let glowSprite: HTMLCanvasElement | null = null;
let coreSprite: HTMLCanvasElement | null = null;

function buildSprites() {
  if (glowSprite && coreSprite) return;

  glowSprite = document.createElement("canvas");
  glowSprite.width = GLOW_RADIUS * 2;
  glowSprite.height = GLOW_RADIUS * 2;
  const gctx = glowSprite.getContext("2d");
  if (gctx) {
    const grad = gctx.createRadialGradient(
      GLOW_RADIUS,
      GLOW_RADIUS,
      0,
      GLOW_RADIUS,
      GLOW_RADIUS,
      GLOW_RADIUS,
    );
    grad.addColorStop(0, "hsla(230, 80%, 70%, 0.12)");
    grad.addColorStop(0.3, "hsla(260, 70%, 65%, 0.06)");
    grad.addColorStop(1, "hsla(260, 70%, 65%, 0)");
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, GLOW_RADIUS * 2, GLOW_RADIUS * 2);
  }

  coreSprite = document.createElement("canvas");
  coreSprite.width = CORE_RADIUS * 2;
  coreSprite.height = CORE_RADIUS * 2;
  const cctx = coreSprite.getContext("2d");
  if (cctx) {
    const grad = cctx.createRadialGradient(
      CORE_RADIUS,
      CORE_RADIUS,
      0,
      CORE_RADIUS,
      CORE_RADIUS,
      CORE_RADIUS,
    );
    grad.addColorStop(0, "hsla(220, 90%, 85%, 0.25)");
    grad.addColorStop(1, "hsla(220, 90%, 85%, 0)");
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, CORE_RADIUS * 2, CORE_RADIUS * 2);
  }
}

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
  const lastTrailTimeRef = useRef(0);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      ctx.clearRect(0, 0, w, h);
      const { x, y, active } = mouseRef.current;
      const trail = trailRef.current;

      // 更新粒子
      for (let i = trail.length - 1; i >= 0; i -= 1) {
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
        ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // 绘制光标光晕（drawImage 离屏 sprite）
      if (active) {
        buildSprites();
        if (glowSprite) {
          ctx.drawImage(glowSprite, x - GLOW_RADIUS, y - GLOW_RADIUS);
        }
        if (coreSprite) {
          ctx.drawImage(coreSprite, x - CORE_RADIUS, y - CORE_RADIUS);
        }
      }
    },
    [],
  );

  // 光标跟随需流畅，保持 60fps；光晕内容柔和，DPR 1.5 足够
  useCanvasAnimation(canvasRef, draw, {
    reduced,
    visible,
    fps: 60,
    maxDpr: 1.5,
  });

  // 鼠标追踪 + 拖尾生成（共享指针追踪）
  useEffect(() => {
    if (reduced) return undefined;

    const unsubscribePointer = subscribePointer((state) => {
      if (!state.active) {
        mouseRef.current.active = false;
        return;
      }
      mouseRef.current.x = state.x;
      mouseRef.current.y = state.y;
      mouseRef.current.active = true;

      const now = performance.now();
      if (now - lastTrailTimeRef.current > 40) {
        lastTrailTimeRef.current = now;
        const trail = trailRef.current;
        trail.push(makeTrail(state.x, state.y));
        if (trail.length > TRAIL_MAX) trail.shift();
      }
    });

    const onClick = (e: MouseEvent) => {
      const trail = trailRef.current;
      for (let i = 0; i < BURST_COUNT; i += 1) {
        trail.push(makeBurst(e.clientX, e.clientY));
      }
      // 限制总量
      while (trail.length > TRAIL_MAX + BURST_COUNT) trail.shift();
    };

    window.addEventListener("click", onClick);

    return () => {
      unsubscribePointer();
      window.removeEventListener("click", onClick);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas ref={canvasRef} className="cursor-glow-canvas" aria-hidden="true" />
  );
}
