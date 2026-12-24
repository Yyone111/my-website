import { useCallback, useRef } from "react";
import type {
  ElementType,
  MouseEventHandler,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";

/**
 * 鼠标追光卡片
 * - 鼠标在卡片上移动时，卡片内部产生跟随鼠标的光斑
 * - 光斑使用 radial-gradient，颜色跟随主题
 * - 同时卡片产生轻微 3D 倾斜
 * - 鼠标离开时光斑平滑回到中心（通过 CSS transition 过渡）
 */

interface SpotlightCardProps {
  children?: ReactNode;
  className?: string;
  as?: ElementType;
  onClick?: MouseEventHandler<HTMLElement>;
  lightColor?: string;
  lightSize?: number;
  [key: string]: unknown;
}

export default function SpotlightCard({
  children,
  className = "",
  as: Tag = "div",
  onClick,
  lightColor = "rgba(106, 17, 203, 0.12)",
  lightSize = 300,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const el = cardRef.current;
      if (!el) return;
      // 移动中移除过渡类，保证光斑即时跟随
      el.classList.remove("is-settling");
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      el.style.setProperty("--spot-x", `${x}px`);
      el.style.setProperty("--spot-y", `${y}px`);
      el.style.setProperty("--spot-color", lightColor);
      el.style.setProperty("--spot-size", `${lightSize}px`);

      // 轻微 3D 倾斜
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rx = ((y - cy) / cy) * -4;
      const ry = ((x - cx) / cx) * 4;
      el.style.setProperty("--tilt-rx", `${rx.toFixed(1)}deg`);
      el.style.setProperty("--tilt-ry", `${ry.toFixed(1)}deg`);
    },
    [lightColor, lightSize],
  );

  const onPointerLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    // 添加过渡类，让光斑和倾斜平滑回到中心
    el.classList.add("is-settling");
    el.style.setProperty("--spot-x", "50%");
    el.style.setProperty("--spot-y", "50%");
    el.style.setProperty("--tilt-rx", "0deg");
    el.style.setProperty("--tilt-ry", "0deg");
  }, []);

  return (
    <Tag
      ref={cardRef}
      className={`spotlight-card ${className}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      {...rest}
    >
      <span className="spotlight-card-glow" aria-hidden="true" />
      <div className="spotlight-card-inner">{children}</div>
    </Tag>
  );
}
