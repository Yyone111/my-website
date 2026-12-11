import { useCallback, useRef } from "react";
import type {
  MouseEventHandler,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";

/**
 * 磁性按钮 — 鼠标靠近时按钮被「吸引」偏移
 * - 鼠标进入按钮周围 60px 范围时，按钮向鼠标方向平滑位移
 * - 同时内部子元素反向位移（视差感）
 * - 鼠标离开时弹性回位
 * - 通过 CSS 变量 --mx / --my 驱动 transform
 */

interface MagneticButtonProps {
  children?: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  strength?: number;
  radius?: number;
  type?: "button" | "submit" | "reset";
}

export default function MagneticButton({
  children,
  className = "",
  onClick,
  strength = 0.35,
  radius = 60,
  type = "button",
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      const el = btnRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = rect.width / 2 + radius;

      if (dist < maxDist) {
        const factor = 1 - dist / maxDist;
        const mx = dx * strength * factor;
        const my = dy * strength * factor;
        el.style.setProperty("--mx", `${mx.toFixed(1)}px`);
        el.style.setProperty("--my", `${my.toFixed(1)}px`);
        // 内部元素反向位移产生视差
        if (innerRef.current) {
          innerRef.current.style.setProperty(
            "--mx",
            `${(-mx * 0.3).toFixed(1)}px`,
          );
          innerRef.current.style.setProperty(
            "--my",
            `${(-my * 0.3).toFixed(1)}px`,
          );
        }
      }
    },
    [strength, radius],
  );

  const onPointerLeave = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    el.style.setProperty("--mx", "0px");
    el.style.setProperty("--my", "0px");
    if (innerRef.current) {
      innerRef.current.style.setProperty("--mx", "0px");
      innerRef.current.style.setProperty("--my", "0px");
    }
  }, []);

  return (
    <button
      ref={btnRef}
      type={type}
      className={`magnetic-btn ${className}`}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <span ref={innerRef} className="magnetic-btn-inner">
        {children}
      </span>
    </button>
  );
}
