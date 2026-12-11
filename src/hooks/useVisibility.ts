import { useEffect, useState } from "react";

/**
 * 检测页面可见性（document.hidden）
 * - 返回 boolean，true 表示页面可见
 * - 监听 visibilitychange 事件
 * - 用于暂停后台动画、停止轮询等场景
 */
export default function useVisibility(): boolean {
  const [visible, setVisible] = useState(
    () => typeof document !== "undefined" && !document.hidden,
  );

  useEffect(() => {
    const handler = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, []);

  return visible;
}
