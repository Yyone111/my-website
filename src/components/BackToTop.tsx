import { memo, useEffect, useRef, useState } from "react";
import UiIcon from "./UiIcon";

/**
 * 回到顶部按钮
 * - 滚动超过 480px 后淡入显示
 * - 点击平滑回到顶部
 * - 固定在右下角（聊天按钮上方），滚动监听用 rAF 节流，收敛后不常驻
 */
export default memo(function BackToTop() {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    let rafId = 0;

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const show = window.scrollY > 480;
        if (show !== visibleRef.current) {
          visibleRef.current = show;
          setVisible(show);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      className={`back-to-top ${visible ? "is-visible" : ""}`}
      aria-label="回到顶部"
      title="回到顶部"
      tabIndex={visible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <UiIcon name="arrow" className="back-to-top-icon" />
    </button>
  );
});
