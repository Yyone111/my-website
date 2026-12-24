import type { CSSProperties } from "react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import useCountUp, { easings } from "../hooks/useCountUp";

interface Phase {
  start: number;
  end: number;
  active: boolean;
}

interface CellData {
  date: string;
  count: number;
  month: number;
  day: number;
}

interface HoveredCell {
  date: string;
  count: number;
  level: number;
}

interface ContribCellProps {
  date: string;
  count: number;
  level: number;
  colIndex: number;
  dayIndex: number;
  onHover: () => void;
  onLeave: () => void;
}

interface MonthLabel {
  key: string;
  month: string;
  col: number;
}

/**
 * 生成过去一年的模拟贡献数据
 * - 工作日概率高、周末概率低
 * - 偶尔有连续活跃期和休息期，模拟真实节奏
 * - 返回 Map<日期字符串, 贡献数>
 */
function generateYearData(): Map<string, number> {
  const data = new Map<string, number>();
  const today = new Date();
  const start = new Date(today);
  start.setFullYear(start.getFullYear() - 1);

  // 用日期做种子，保证每次渲染数据一致
  let seed =
    start.getFullYear() * 10000 +
    (start.getMonth() + 1) * 100 +
    start.getDate();
  const rand = () => {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 模拟几个活跃期和休息期
  const phases: Phase[] = [];
  let phaseStart = 0;
  while (phaseStart < 365) {
    const active = rand() > 0.3;
    const length = Math.floor(rand() * 21) + 7;
    phases.push({
      start: phaseStart,
      end: Math.min(phaseStart + length, 365),
      active,
    });
    phaseStart += length;
  }

  for (let d = 0; d < 365; d += 1) {
    const date = new Date(start);
    date.setDate(date.getDate() + d);
    const key = date.toISOString().slice(0, 10);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    const phase = phases.find((p) => d >= p.start && d < p.end);
    const baseActive = phase?.active ?? true;

    let count = 0;
    if (baseActive) {
      if (isWeekend) {
        count = rand() > 0.55 ? Math.floor(rand() * 3) + 1 : 0;
      } else {
        const r = rand();
        if (r > 0.15) count = Math.floor(rand() * 8) + 1;
        if (r > 0.85) count = Math.floor(rand() * 6) + 8;
      }
    } else if (!isWeekend && rand() > 0.6) {
      count = Math.floor(rand() * 3) + 1;
    }

    data.set(key, count);
  }
  return data;
}

const LEVEL_COLORS: string[] = [
  "rgba(0, 0, 0, 0.04)",
  "#9be9a8",
  "#40c463",
  "#30a14e",
  "#216e39",
];

function levelFor(count: number): number {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 8) return 3;
  return 4;
}

const ContribCell = memo(function ContribCell({
  date,
  count,
  level,
  colIndex,
  dayIndex,
  onHover,
  onLeave,
}: ContribCellProps) {
  return (
    <div
      className="contrib-cell"
      style={{
        background: LEVEL_COLORS[level],
        animationDelay: `${colIndex * 8 + dayIndex * 4}ms`,
      }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    />
  );
});

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * GitHub 风格年度贡献热力图
 * - 52 周 × 7 天网格，色块深浅代表当日贡献量
 * - 悬停显示日期和贡献数
 * - 进入视口时逐列点亮，模拟「时间流过」
 * - 底部汇总：总贡献数 + 活跃天数 + 最长连续
 */
export default function ContributionGraph() {
  const data = useMemo(() => generateYearData(), []);
  const [hovered, setHovered] = useState<HoveredCell | null>(null);
  const [revealedCols, setRevealedCols] = useState(0);
  const [summaryVisible, setSummaryVisible] = useState(false);
  const containerRef = useRef<HTMLElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);

  const handleCellHover = useCallback((cellData: HoveredCell) => {
    setHovered(cellData);
  }, []);

  const handleCellLeave = useCallback(() => {
    setHovered(null);
  }, []);

  const totalContributions = useMemo(() => {
    let sum = 0;
    data.forEach((v) => {
      sum += v;
    });
    return sum;
  }, [data]);

  const activeDays = useMemo(() => {
    let count = 0;
    data.forEach((v) => {
      if (v > 0) count += 1;
    });
    return count;
  }, [data]);

  const maxStreak = useMemo(() => {
    let max = 0;
    let cur = 0;
    const sorted = [...data.entries()].sort(([a], [b]) => a.localeCompare(b));
    for (const [, v] of sorted) {
      if (v > 0) {
        cur += 1;
        max = Math.max(max, cur);
      } else cur = 0;
    }
    return max;
  }, [data]);

  // 构建 52 周 × 7 天的列数组
  const weeks = useMemo(() => {
    const today = new Date();
    const start = new Date(today);
    start.setFullYear(start.getFullYear() - 1);
    // 对齐到周日
    start.setDate(start.getDate() - start.getDay());

    const cols: CellData[][] = [];
    const cursor = new Date(start);
    for (let w = 0; w < 53; w += 1) {
      const col: CellData[] = [];
      for (let d = 0; d < 7; d += 1) {
        const key = cursor.toISOString().slice(0, 10);
        col.push({
          date: key,
          count: data.get(key) || 0,
          month: cursor.getMonth(),
          day: cursor.getDate(),
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      cols.push(col);
    }
    return cols;
  }, [data]);

  const reduced = usePrefersReducedMotion();

  // 进入视口后启动逐列揭示动画（IntersectionObserver 替代立即 rAF）
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (reduced) {
      setRevealedCols(weeks.length);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        let col = 0;
        const total = weeks.length;
        const step = () => {
          col += 2;
          setRevealedCols(Math.min(col, total));
          if (col < total) {
            requestAnimationFrame(step);
          }
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.2 },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [weeks.length, reduced]);

  // 月份标签位置（用 col 索引做 key，避免跨年同月重复）
  const monthLabels = useMemo(() => {
    const labels: MonthLabel[] = [];
    let lastMonth = -1;
    weeks.forEach((col, wi) => {
      const firstDay = col[0];
      if (firstDay && firstDay.month !== lastMonth) {
        labels.push({
          key: `m-${wi}`,
          month: MONTH_LABELS[firstDay.month],
          col: wi,
        });
        lastMonth = firstDay.month;
      }
    });
    return labels;
  }, [weeks]);

  // 汇总区域进入视口后启动数字滚动
  useEffect(() => {
    const el = summaryRef.current;
    if (!el) return;

    if (reduced) {
      setSummaryVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSummaryVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [reduced]);

  // 数字滚动动画
  const totalContributionsAnim = useCountUp({
    end: totalContributions,
    duration: 1400,
    enabled: summaryVisible,
    easing: easings.easeOutExpo,
  });

  const activeDaysAnim = useCountUp({
    end: activeDays,
    duration: 1200,
    enabled: summaryVisible,
    easing: easings.easeOutExpo,
  });

  const maxStreakAnim = useCountUp({
    end: maxStreak,
    duration: 1000,
    enabled: summaryVisible,
    easing: easings.easeOutBack,
  });

  return (
    <section
      className="contrib-graph reveal"
      style={{ "--i": 3 } as CSSProperties}
      ref={containerRef}
    >
      <div className="contrib-head">
        <div className="contrib-title-row">
          <span className="contrib-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </span>
          <h3 className="contrib-title">编码节奏</h3>
          <span className="contrib-sub">过去一年的提交足迹</span>
        </div>
        <div className="contrib-legend">
          <span>少</span>
          {LEVEL_COLORS.map((color, i) => (
            <span
              key={i}
              className="contrib-legend-cell"
              style={{ background: color }}
            />
          ))}
          <span>多</span>
        </div>
      </div>

      <div className="contrib-scroll">
        <div
          className="contrib-grid-wrap"
          style={{ "--col-step": "15px" } as CSSProperties}
        >
          {/* 月份行 */}
          <div className="contrib-months" style={{ paddingLeft: 28 }}>
            {monthLabels.map((label) => (
              <span
                key={label.key}
                className="contrib-month-label"
                style={{ left: `calc(var(--col-step) * ${label.col})` }}
              >
                {label.month}
              </span>
            ))}
          </div>

          <div className="contrib-grid-body">
            {/* 星期标签列 */}
            <div className="contrib-weekdays">
              {WEEKDAY_LABELS.map((label, i) => (
                <span key={i} className="contrib-weekday-label">
                  {label}
                </span>
              ))}
            </div>

            {/* 热力网格 */}
            <div className="contrib-grid">
              {weeks.map((col, wi) => (
                <div
                  key={wi}
                  className={`contrib-col ${wi < revealedCols ? "is-revealed" : ""}`}
                  style={{ transitionDelay: `${wi * 8}ms` }}
                >
                  {col.map((cell, di) => {
                    const level = levelFor(cell.count);
                    return (
                      <ContribCell
                        key={cell.date}
                        date={cell.date}
                        count={cell.count}
                        level={level}
                        colIndex={wi}
                        dayIndex={di}
                        onHover={() => handleCellHover({ ...cell, level })}
                        onLeave={handleCellLeave}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 悬停提示 */}
      {hovered && (
        <div className="contrib-tooltip">
          <strong>{hovered.count}</strong>
          <span> contributions</span>
          <em>{hovered.date}</em>
        </div>
      )}

      {/* 底部汇总 */}
      <div className="contrib-summary" ref={summaryRef}>
        <div className="contrib-stat">
          <strong
            className={`contrib-stat-value ${summaryVisible ? "is-animated" : ""}`}
          >
            {totalContributionsAnim.displayValue}
          </strong>
          <span>总贡献</span>
        </div>
        <div className="contrib-stat">
          <strong
            className={`contrib-stat-value ${summaryVisible ? "is-animated" : ""}`}
          >
            {activeDaysAnim.displayValue}
          </strong>
          <span>活跃天</span>
        </div>
        <div className="contrib-stat">
          <strong
            className={`contrib-stat-value ${summaryVisible ? "is-animated" : ""}`}
          >
            {maxStreakAnim.displayValue}
          </strong>
          <span>最长连续</span>
        </div>
      </div>
    </section>
  );
}
