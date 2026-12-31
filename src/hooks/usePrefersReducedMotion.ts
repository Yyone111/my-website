import { useEffect, useState } from "react";

const MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * 模块级共享：
 * - 全天只创建 1 个 MediaQueryList
 * - 只挂 1 个 change 监听，各 Hook 实例通过订阅集合接收通知
 *   （翻牌时钟有 6 个 FlipDigit，过去会产生 6 次 matchMedia + 6 个监听）
 */
let sharedQuery: MediaQueryList | null | undefined;
const subscribers = new Set<(reduced: boolean) => void>();

function getSharedQuery(): MediaQueryList | null {
  if (sharedQuery !== undefined) return sharedQuery;
  if (typeof window === "undefined" || !window.matchMedia) {
    sharedQuery = null;
    return sharedQuery;
  }
  sharedQuery = window.matchMedia(MEDIA_QUERY);
  return sharedQuery;
}

function handleMediaChange(event: MediaQueryListEvent) {
  subscribers.forEach((notify) => notify(event.matches));
}

/**
 * 检测用户是否偏好减少动画（prefers-reduced-motion: reduce）
 * - 返回 boolean，SSR 安全（typeof window 检查）
 * - 实时监听媒体查询变化（如系统设置切换）
 */
export default function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => getSharedQuery()?.matches ?? false,
  );

  useEffect(() => {
    const query = getSharedQuery();
    if (!query) return undefined;

    if (subscribers.size === 0) {
      query.addEventListener("change", handleMediaChange);
    }
    subscribers.add(setReduced);

    // 订阅建立后同步一次，避免挂载期间系统设置已切换导致初值过期
    setReduced(query.matches);

    return () => {
      subscribers.delete(setReduced);
      if (subscribers.size === 0) {
        query.removeEventListener("change", handleMediaChange);
      }
    };
  }, []);

  return reduced;
}
