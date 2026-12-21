import { useEffect, useRef, useState } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 全局点击涟漪
 * - 在 pointerdown 位置生成一圈扩散的光环，纯 transform/opacity 动画
 * - 输入框内的点击不触发，避免干扰文字编辑
 * - 尊重 prefers-reduced-motion：命中后不监听事件
 */

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const LIFETIME = 700;
const MAX_RIPPLES = 6;

export default function ClickRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const seqRef = useRef(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          "input, textarea, select, [contenteditable='true'], .chat-panel",
        )
      ) {
        return;
      }
      const id = (seqRef.current += 1);
      setRipples((prev) => [
        ...prev.slice(-(MAX_RIPPLES - 1)),
        { id, x: event.clientX, y: event.clientY },
      ]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, LIFETIME);
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [reduced]);

  return (
    <div className="click-ripple-layer" aria-hidden="true">
      {ripples.map((item) => (
        <span
          key={item.id}
          className="click-ripple"
          style={{ left: item.x, top: item.y }}
        />
      ))}
    </div>
  );
}
