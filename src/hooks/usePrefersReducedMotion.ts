import { useEffect, useMemo, useState } from "react";

const MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * 检测用户是否偏好减少动画（prefers-reduced-motion: reduce）
 * - 返回 boolean，SSR 安全（typeof window 检查）
 * - 实时监听媒体查询变化（如系统设置切换）
 * - 缓存 MediaQueryList 对象，避免每次 render 重建
 */
export default function usePrefersReducedMotion(): boolean {
  const query = useMemo(() => {
    if (typeof window === "undefined" || !window.matchMedia) return null;
    return window.matchMedia(MEDIA_QUERY);
  }, []);

  const [reduced, setReduced] = useState(() => query?.matches ?? false);

  useEffect(() => {
    if (!query) return undefined;
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  }, [query]);

  return reduced;
}
