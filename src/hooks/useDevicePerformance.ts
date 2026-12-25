import { useEffect, useState } from "react";
import type { PerformanceTier } from "../types";

/**
 * 设备性能检测
 * - 根据硬件并发数、内存判断设备等级
 * - 返回 "high" | "medium" | "low"
 * - 用于动态降级 Canvas 动画、粒子数量等
 * - 同步初始化，避免先渲染 medium 再切到 high 造成的 Canvas 挂载/卸载
 */

export function detectPerformanceTier(): PerformanceTier {
  if (typeof navigator === "undefined") return "medium";

  const cores = navigator.hardwareConcurrency || 2;
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;

  // 低端设备：双核以下或内存 <= 4GB
  if (cores <= 2 || memory <= 4) return "low";

  // 高端设备：8 核以上且内存 >= 8GB
  if (cores >= 8 && memory >= 8) return "high";

  return "medium";
}

export default function useDevicePerformance(): PerformanceTier {
  const [tier, setTier] = useState<PerformanceTier>(() =>
    detectPerformanceTier(),
  );

  useEffect(() => {
    setTier(detectPerformanceTier());
  }, []);

  return tier;
}
