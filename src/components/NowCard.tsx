import type { CSSProperties } from "react";
import { memo, useEffect, useRef, useState } from "react";
import { NOW_STATUS } from "../data";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * 单个翻牌数字组件
 * - 数字变化时触发翻牌动画
 * - 使用 CSS 3D transform 实现翻转效果
 */
const FlipDigit = memo(function FlipDigit({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const [isFlipping, setIsFlipping] = useState(false);
  const prevValueRef = useRef(value);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (value !== prevValueRef.current) {
      if (!reduced) {
        setIsFlipping(true);
        // 翻牌动画中间切换数字
        const timer = setTimeout(() => {
          setDisplayValue(value);
          setIsFlipping(false);
        }, 150);
        prevValueRef.current = value;
        return () => clearTimeout(timer);
      } else {
        setDisplayValue(value);
        prevValueRef.current = value;
      }
    }
  }, [value, reduced]);

  return (
    <span
      className={`flip-digit ${isFlipping ? "is-flipping" : ""} ${className}`}
    >
      {displayValue}
    </span>
  );
});

/**
 * 翻牌时钟组件
 * - 显示时:分:秒
 * - 秒数变化时触发翻牌动画
 */
function FlipClock({
  hours,
  minutes,
  seconds,
}: {
  hours: string;
  minutes: string;
  seconds: string;
}) {
  return (
    <span className="flip-clock" aria-label="当前时间">
      <FlipDigit value={hours[0]} className="flip-digit-hour" />
      <FlipDigit value={hours[1]} className="flip-digit-hour" />
      <span className="flip-clock-separator">:</span>
      <FlipDigit value={minutes[0]} className="flip-digit-minute" />
      <FlipDigit value={minutes[1]} className="flip-digit-minute" />
      <span className="flip-clock-separator">:</span>
      <FlipDigit value={seconds[0]} className="flip-digit-second" />
      <FlipDigit value={seconds[1]} className="flip-digit-second" />
    </span>
  );
}

// 首页「此刻」侧卡：实时钟 + 当前状态列表
export default function NowCard() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateText = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${
    WEEKDAYS[now.getDay()]
  }`;

  return (
    <aside className="now-card reveal" style={{ "--i": 3 } as CSSProperties}>
      <p className="now-kicker">此刻 · NOW</p>
      <p className="now-clock">
        <FlipClock
          hours={pad(now.getHours())}
          minutes={pad(now.getMinutes())}
          seconds={pad(now.getSeconds())}
        />
      </p>
      <p className="now-date">{dateText}</p>
      <ul className="now-list">
        {NOW_STATUS.map((item, index) => (
          <li
            className="now-item"
            key={item.label}
            style={{ "--item-delay": `${index * 80}ms` } as CSSProperties}
          >
            <span className="now-item-label">{item.label}</span>
            <span className="now-item-value">{item.value}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
