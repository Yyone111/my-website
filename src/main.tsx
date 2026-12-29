import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { initTheme } from "./hooks/useTheme";

// 渲染前同步应用主题，避免暗色模式首屏闪白
initTheme();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
