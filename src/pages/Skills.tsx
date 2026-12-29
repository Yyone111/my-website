import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";
import TextScramble from "../components/TextScramble";
import useCountUp from "../hooks/useCountUp";
import { SKILL_GROUPS, STACK_FOCUS } from "../data";

// 与作品页封面同一组色调，保持页面间视觉语言一致
const GROUP_TONES = ["#3f6cac", "#2f8f6b", "#9a6a2f"];

interface CountUpLevelProps {
  value: number;
}

/**
 * 技能等级数字滚动
 * 进入视口后才开始滚动，避免首屏之外的卡片提前播完看不到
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
    <div className="page-shell">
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

      <div className="skill-group-grid">
        {SKILL_GROUPS.map((group, groupIndex) => {
          const average = Math.round(
            group.items.reduce((sum, item) => sum + item.level, 0) /
              group.items.length,
          );
          return (
            <section
              className="skill-group-card reveal"
              style={
                {
                  "--i": groupIndex + 1,
                  "--tone": GROUP_TONES[groupIndex % GROUP_TONES.length],
                } as CSSProperties
              }
              key={group.title}
            >
              <header className="skill-group-head">
                <span className="skill-group-icon">
                  <UiIcon name={group.icon} />
                </span>
                <div className="skill-group-heading">
                  <h3 className="skill-group-title">
                    <TextScramble text={group.title} />
                  </h3>
                  <p className="skill-group-desc">{group.desc}</p>
                </div>
                <span className="skill-group-meta">
                  {group.items.length} 项 · 均 {average}%
                </span>
              </header>
              <ul className="skill-detail-list">
                {group.items.map((item, index) => (
                  <li
                    className="skill-detail-item"
                    key={item.name}
                    style={{ "--order": index } as CSSProperties}
                  >
                    <div className="skill-detail-head">
                      <span className="skill-detail-name">{item.name}</span>
                      <span className="skill-detail-note">{item.note}</span>
                      <span className="skill-detail-level">
                        <CountUpLevel value={item.level} />
                      </span>
                    </div>
                    <div className="skill-detail-bar">
                      <span
                        style={
                          {
                            width: `${item.level}%`,
                            "--progress": `${item.level}%`,
                          } as CSSProperties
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

      <section
        className="function-card skill-legend-card reveal"
        style={{ "--i": 4 } as CSSProperties}
      >
        <header className="skill-legend-head">
          <h3 className="skill-legend-title">怎么理解这些数字</h3>
          <p className="skill-legend-sub">
            百分比只代表熟悉程度，不代表能力边界。
          </p>
        </header>
        <div className="skill-legend">
          <div className="skill-legend-item">
            <strong>70 - 79</strong>
            <span>能独立完成常见需求，遇到边界问题需要查证。</span>
          </div>
          <div className="skill-legend-item">
            <strong>80 - 89</strong>
            <span>熟悉生态与最佳实践，能给出方案并解释取舍。</span>
          </div>
          <div className="skill-legend-item">
            <strong>90 +</strong>
            <span>能处理疑难问题，也能把经验沉淀成规范。</span>
          </div>
        </div>
      </section>
    </div>
  );
}
