import { useEffect, useState } from "react";
import type { PerformanceTier } from "../types";

/**
 * 设备性能检测
 * - 根据硬件并发数、内存判断设备等级
 * - 返回 "high" | "medium" | "low"
 * - 用于动态降级 Canvas 动画、粒子数量等
 */
export default function useDevicePerformance(): PerformanceTier {
  const [tier, setTier] = useState<PerformanceTier>("medium");

  useEffect(() => {
    const detect = () => {
      const cores = navigator.hardwareConcurrency || 2;
      const memory =
        (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;

      // 低端设备：双核以下或内存 <= 4GB
      if (cores <= 2 || memory <= 4) {
        setTier("low");
        return;
      }

      // 高端设备：8 核以上且内存 >= 8GB
      if (cores >= 8 && memory >= 8) {
        setTier("high");
        return;
      }

      setTier("medium");
    };

    detect();
  }, []);

  return tier;
}
