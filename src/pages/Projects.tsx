import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";
import TextScramble from "../components/TextScramble";
import useTiltCards from "../hooks/useTiltCards";
import { PROJECTS } from "../data";

const ALL = "全部";

export default function Projects() {
  const [active, setActive] = useState<string>(ALL);
  const tiltRef = useTiltCards();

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

  return (
    <div className="page-shell" ref={tiltRef}>
      <PageHeader
        kicker="01 — PROJECTS"
        title="精选作品"
        desc="从个人站点到小工具，每个项目都解决过真实问题。按类型筛选，看看不同方向的实践。"
      />

      <div className="filter-bar reveal" style={{ "--i": 1 } as CSSProperties}>
        <span className="filter-bar-icon">
          <UiIcon name="filter" />
        </span>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`filter-chip ${active === category ? "is-active" : ""}`}
            aria-pressed={active === category}
            onClick={() => setActive(category)}
          >
            {category}
            <span className="filter-chip-count">
              {category === ALL
                ? PROJECTS.length
                : PROJECTS.filter((p) => p.category === category).length}
            </span>
          </button>
        ))}
      </div>

      {/* key 绑定筛选值：切换分类时整组重挂载，入场动画会重新播放 */}
      <div className="projects-grid projects-page-grid" key={active}>
        {list.map((project, index) => (
          <article
            key={project.key}
            className="project-card tilt-card"
            style={{ "--i": index } as CSSProperties}
          >
            <div className="project-card-body">
              <div
                className="project-image"
                role="presentation"
                style={{ "--tone": project.tone } as CSSProperties}
              >
                <span className="project-cover-icon">
                  <UiIcon name={project.icon} />
                </span>
                <span className="project-cover-meta">{project.meta}</span>
                <span className="project-cover-year">{project.year}</span>
                <span className="project-glare" aria-hidden="true" />
              </div>
              <div className="project-info">
                <div className="project-title-row">
                  <h4>
                    <TextScramble text={project.title} speed={26} />
                  </h4>
                  <span className="project-category">{project.category}</span>
                </div>
                <p className="project-desc">{project.detail}</p>
                <div className="project-tags">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
