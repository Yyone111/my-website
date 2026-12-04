import { useEffect, useRef } from "react";

/**
 * 顶部滚动进度条
 * - 固定在视口顶部，高度 3px
 * - 使用 requestAnimationFrame 实现丝滑更新
 * - 带渐变色 + 发光效果
 */
export default function ScrollProgress() {
  const barRef = useRef(null);
  const rafRef = useRef(0);
  const targetRef = useRef(0);
  const currentRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
      const scrollHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      targetRef.current = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    };

    const tick = () => {
      // 线性插值，平滑过渡
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) > 0.01) {
        currentRef.current += diff * 0.15;
        if (barRef.current) {
          barRef.current.style.width = `${currentRef.current}%`;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    currentRef.current = targetRef.current;
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={barRef} className="scroll-progress-bar" style={{ width: "0%" }} />
    </div>
  );
}
