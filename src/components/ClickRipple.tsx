import { memo, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 全局点击反馈：光点迸发 + 渐变细环
 * - pointerdown 位置生成一圈渐变细环与数颗向外飞散的小光点，纯 transform/opacity 动画
 * - 仅响应鼠标左键（button === 0），右键/中键不触发
 * - 输入框内的点击不触发，避免干扰文字编辑
 * - 尊重 prefers-reduced-motion：命中后不监听事件
 */

interface Spark {
  dx: number;
  dy: number;
  size: number;
  delay: number;
}

interface Burst {
  id: number;
  x: number;
  y: number;
  sparks: Spark[];
}

const LIFETIME = 620;
const MAX_BURSTS = 5;
const SPARK_COUNT = 6;

const makeSparks = (): Spark[] =>
  Array.from({ length: SPARK_COUNT }, (_, index) => {
    const angle =
      (Math.PI * 2 * index) / SPARK_COUNT + (Math.random() - 0.5) * 0.6;
    const distance = 16 + Math.random() * 18;
    return {
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance,
      size: 2.5 + Math.random() * 2.5,
      delay: Math.round(Math.random() * 40),
    };
  });

export default memo(function ClickRipple() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const seqRef = useRef(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      // 仅响应左键点击
      if (event.button !== 0) return;

      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          "input, textarea, select, [contenteditable='true'], .chat-panel",
        )
      ) {
        return;
      }
      const id = (seqRef.current += 1);
      setBursts((prev) => [
        ...prev.slice(-(MAX_BURSTS - 1)),
        { id, x: event.clientX, y: event.clientY, sparks: makeSparks() },
      ]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, LIFETIME);
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [reduced]);

  return (
    <div className="click-burst-layer" aria-hidden="true">
      {bursts.map((item) => (
        <span
          key={item.id}
          className="click-burst"
          style={{ left: item.x, top: item.y }}
        >
          <span className="click-burst-ring" />
          {item.sparks.map((spark, index) => (
            <span
              key={index}
              className="click-burst-spark"
              style={
                {
                  "--dx": `${spark.dx.toFixed(1)}px`,
                  "--dy": `${spark.dy.toFixed(1)}px`,
                  "--size": `${spark.size.toFixed(1)}px`,
                  "--delay": `${spark.delay}ms`,
                } as CSSProperties
              }
            />
          ))}
        </span>
      ))}
    </div>
  );
});
