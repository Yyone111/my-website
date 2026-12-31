import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import PageHeader from "../components/PageHeader";
import TextScramble from "../components/TextScramble";
import useCountUp from "../hooks/useCountUp";
import { SKILL_GROUPS, STACK_FOCUS } from "../data";

// 与作品页同一组色调，作为每组的刻度色
const GROUP_TONES = ["#3f6cac", "#2f8f6b", "#9a6a2f"];

interface CountUpLevelProps {
  value: number;
}

/**
 * 技能等级数字滚动
 * 进入视口后才开始滚动，避免首屏之外的条目提前播完看不到
 */
function CountUpLevel({ value }: CountUpLevelProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { displayValue } = useCountUp({
    end: value,
    duration: 900,
    enabled: inView,
  });

  return <span ref={ref}>{displayValue}</span>;
}

export default function Skills() {
  return (
    <div className="page-shell skills-page">
      <PageHeader
        kicker="02 — SKILLS"
        title="技能与工具"
        desc="自评百分比只代表熟悉程度，不代表边界。真正决定交付的是能否把需求拆清楚并稳定落地。"
      >
        <div className="stack-focus-list page-head-tags">
          {STACK_FOCUS.map((item) => (
            <span key={item} className="stack-focus-tag">
              {item}
            </span>
          ))}
        </div>
      </PageHeader>

      {/* 技能仪表：大编号分组 + 刻度尺，不用卡片 */}
      <div className="sk-board">
        {SKILL_GROUPS.map((group, groupIndex) => {
          const average = Math.round(
            group.items.reduce((sum, item) => sum + item.level, 0) /
              group.items.length,
          );
          return (
            <section
              className="sk-section reveal"
              style={
                {
                  "--i": groupIndex + 1,
                  "--tone": GROUP_TONES[groupIndex % GROUP_TONES.length],
                } as CSSProperties
              }
              key={group.title}
            >
              <header className="sk-section-head">
                <span className="sk-section-no" aria-hidden="true">
                  {String(groupIndex + 1).padStart(2, "0")}
                </span>
                <div className="sk-section-titles">
                  <h3 className="sk-section-title">
                    <TextScramble text={group.title} />
                  </h3>
                  <p className="sk-section-desc">{group.desc}</p>
                </div>
                <span className="sk-section-avg">
                  <em>{average}</em>
                  <span>平均</span>
                </span>
              </header>

              <ul className="sk-rows">
                {group.items.map((item) => (
                  <li className="sk-row" key={item.name}>
                    <div className="sk-row-top">
                      <span className="sk-row-name">{item.name}</span>
                      <span className="sk-row-note">{item.note}</span>
                      <span className="sk-row-level">
                        <CountUpLevel value={item.level} />
                        <small>%</small>
                      </span>
                    </div>
                    <div
                      className="sk-ruler"
                      role="img"
                      aria-label={`${item.name} 自评 ${item.level}%`}
                    >
                      <span
                        className="sk-ruler-fill"
                        style={
                          { width: `${item.level}%` } as CSSProperties
                        }
                      />
                      <span
                        className="sk-ruler-mark"
                        style={
                          { left: `${item.level}%` } as CSSProperties
                        }
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* 刻度说明：页脚式注释 */}
      <section
        className="sk-legend reveal"
        style={{ "--i": 4 } as CSSProperties}
      >
        <span className="sk-legend-title">刻度说明</span>
        <div className="sk-legend-list">
          <span className="sk-legend-item">
            <strong>70 - 79</strong>
            能独立完成常见需求，边界问题需查证。
          </span>
          <span className="sk-legend-item">
            <strong>80 - 89</strong>
            熟悉生态与最佳实践，能讲清方案取舍。
          </span>
          <span className="sk-legend-item">
            <strong>90 +</strong>
            能处理疑难问题，也能沉淀成规范。
          </span>
        </div>
      </section>
    </div>
  );
}
