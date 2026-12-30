import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "yy-theme";

/** 解析初始主题：优先本地存储，其次跟随系统偏好，默认亮色 */
function resolveInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // localStorage 不可用时忽略
  }
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

/** 把主题写到 html[data-theme] 与 body.dark-mode（两套 CSS 选择器都兼容） */
function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.body.classList.toggle("dark-mode", theme === "dark");
  // 同步浏览器地址栏 / 系统 UI 的主题色
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "dark" ? "#0f1726" : "#f4f7f2");
  }
}

/**
 * 在 React 渲染前同步应用主题，避免暗色模式首屏闪白
 * 在 main.tsx 入口调用一次即可
 */
export function initTheme(): Theme {
  const theme = resolveInitialTheme();
  applyTheme(theme);
  return theme;
}

/**
 * 主题切换 hook
 * - 读写 localStorage，支持跟随系统偏好作为初始值
 * - 切换时同步到 html[data-theme] / body.dark-mode
 */
export default function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => resolveInitialTheme());

  useEffect(() => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // 忽略存储异常（隐私模式等）
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggleTheme };
}
