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
 * - 自持秒级定时器：重渲染范围收敛到时钟本身，不再带动整张卡片
 */
const FlipClock = memo(function FlipClock() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());
  const seconds = pad(now.getSeconds());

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
});

/**
 * 日期行组件
 * - 只在跨天时更新（精算到次日零点后 1s），其余时间零渲染
 */
const NowDate = memo(function NowDate() {
  const [day, setDay] = useState<Date>(() => new Date());

  useEffect(() => {
    let timer = 0;

    const schedule = () => {
      const current = new Date();
      const nextMidnight = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + 1,
      );
      // 多留 1s 余量，确保跨天后读到的是新日期
      timer = window.setTimeout(
        () => {
          setDay(new Date());
          schedule();
        },
        nextMidnight.getTime() - current.getTime() + 1000,
      );
    };

    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <p className="now-date">
      {day.getFullYear()}年{day.getMonth() + 1}月{day.getDate()}日 ·{" "}
      {WEEKDAYS[day.getDay()]}
    </p>
  );
});

/**
 * 状态列表组件
 * - 内容为静态数据，组件挂载后不再重渲染
 */
const NowStatusList = memo(function NowStatusList() {
  return (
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
  );
});

// 首页「此刻」侧卡：实时钟 + 当前状态列表
// 拆分为独立子组件后，秒级更新只落在 FlipClock，卡片本体零重渲染
const NowCard = memo(function NowCard() {
  return (
    <aside className="now-card reveal" style={{ "--i": 3 } as CSSProperties}>
      <p className="now-kicker">此刻 · NOW</p>
      <p className="now-clock">
        <FlipClock />
      </p>
      <NowDate />
      <NowStatusList />
    </aside>
  );
});

export default NowCard;
