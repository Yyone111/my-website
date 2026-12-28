import { memo, useEffect, useRef } from "react";

/**
 * 顶部滚动进度条
 * - 固定在视口顶部，高度 3px
 * - 使用 requestAnimationFrame + transform: scaleX 实现丝滑更新（合成层，不触发重排）
 * - 带渐变色 + 发光效果
 */
export default memo(function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const targetRef = useRef(0);
  const currentRef = useRef(0);

  useEffect(() => {
    const bar = barRef.current;

    const applyScale = () => {
      if (bar) {
        bar.style.transform = `scaleX(${(currentRef.current / 100).toFixed(4)})`;
      }
    };

    const tick = () => {
      // 线性插值，平滑过渡；收敛后停止 rAF，避免常驻 60fps 空转
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) > 0.01) {
        currentRef.current += diff * 0.15;
        applyScale();
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = targetRef.current;
        applyScale();
        rafRef.current = 0;
      }
    };

    const onScroll = () => {
      const scrollTop =
        document.documentElement.scrollTop || document.body.scrollTop;
      const scrollHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      targetRef.current =
        scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    currentRef.current = targetRef.current;
    applyScale();

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div
        ref={barRef}
        className="scroll-progress-bar"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
});
