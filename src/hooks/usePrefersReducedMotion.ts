import { useEffect, useState } from "react";

/**
 * 检测用户是否偏好减少动画（prefers-reduced-motion: reduce）
 * - 返回 boolean，SSR 安全（typeof window 检查）
 * - 实时监听媒体查询变化（如系统设置切换）
 */
export default function usePrefersReducedMotion(): boolean {
  const query =
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  const [reduced, setReduced] = useState(() => query?.matches ?? false);

  useEffect(() => {
    if (!query) return undefined;
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  }, [query]);

  return reduced;
}
