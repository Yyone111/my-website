import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import PageHeader from "../components/PageHeader";
import TextScramble from "../components/TextScramble";
import { PROJECTS } from "../data";

const ALL = "全部";

export default function Projects() {
  const [active, setActive] = useState<string>(ALL);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimerRef = useRef(0);

  useEffect(() => {
    return () => window.clearTimeout(transitionTimerRef.current);
  }, []);

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(PROJECTS.map((p) => p.category)))],
    [],
  );

  const list = useMemo(
    () =>
      active === ALL
        ? PROJECTS
        : PROJECTS.filter((project) => project.category === active),
    [active],
  );

  const handleCategoryChange = useCallback(
    (category: string) => {
      if (category === active || isTransitioning) return;

      setIsTransitioning(true);
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = window.setTimeout(() => {
        setActive(category);
        setIsTransitioning(false);
      }, 180);
    },
    [active, isTransitioning],
  );

  return (
    <div className="page-shell projects-page">
      <PageHeader
        kicker="01 — PROJECTS"
        title="精选作品"
        desc="从个人站点到小工具，每个项目都解决过真实问题。按类型筛选，看看不同方向的实践。"
      />

      {/* 筛选：编辑部式文字标签，不用胶囊卡片 */}
      <div className="pr-index-bar reveal" style={{ "--i": 1 } as CSSProperties}>
        <span className="pr-index-label">INDEX</span>
        {categories.map((category) => {
          const count =
            category === ALL
              ? PROJECTS.length
              : PROJECTS.filter((p) => p.category === category).length;
          return (
            <button
              key={category}
              type="button"
              className={`pr-index-tab ${active === category ? "is-active" : ""}`}
              aria-pressed={active === category}
              onClick={() => handleCategoryChange(category)}
              disabled={isTransitioning}
            >
              {category}
              <span className="pr-index-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* 作品：编号 + 细分隔线的档案索引列表 */}
      <div
        className={`pr-list ${isTransitioning ? "is-exiting" : ""}`}
        key={active}
      >
        {list.map((project, index) => (
          <article
            key={project.key}
            className="pr-row reveal"
            style={
              {
                "--i": index + 1,
                "--tone": project.tone,
              } as CSSProperties
            }
          >
            <span className="pr-row-index" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="pr-row-main">
              <div className="pr-row-head">
                <h3 className="pr-row-title">
                  <TextScramble text={project.title} speed={26} />
                </h3>
                <span className="pr-row-meta">{project.meta}</span>
              </div>
              <p className="pr-row-desc">{project.detail}</p>
              <ul className="pr-row-tags">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>

            <div className="pr-row-side">
              <span className="pr-row-category">{project.category}</span>
              <span className="pr-row-year">{project.year}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
