import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";
import SpotlightCard from "../components/SpotlightCard";
import ScrollZoomText from "../components/ScrollZoomText";
import useTiltCards from "../hooks/useTiltCards";
import { PROJECTS } from "../data";

const ALL = "全部";

export default function Projects() {
  const [active, setActive] = useState<string>(ALL);
  const projectsRef = useTiltCards(true);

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
    <div className="page-shell">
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

      {/* Apple 风格：滚动缩放过渡标题 */}
      <ScrollZoomText
        className="projects-scroll-title"
        fromScale={0.5}
        toScale={1}
      >
        每个项目，都是一次真实问题的解答。
      </ScrollZoomText>

      <div className="projects-grid projects-page-grid" ref={projectsRef}>
        {list.map((project, index) => (
          <SpotlightCard
            key={project.key}
            className="project-card tilt-card reveal"
            style={{ "--i": index + 2 } as CSSProperties}
          >
            <div
              className="project-image"
              role="presentation"
              style={
                {
                  background: project.tone,
                  "--tone": project.tone,
                } as CSSProperties
              }
            >
              <span className="project-cover-icon">
                <UiIcon name={project.icon} />
              </span>
              <span className="project-cover-meta">{project.meta}</span>
              <span className="project-cover-year">{project.year}</span>
            </div>
            <div className="project-info">
              <div className="project-title-row">
                <h4>{project.title}</h4>
                <span className="project-category">{project.category}</span>
              </div>
              <p className="project-desc">{project.detail}</p>
              <div className="project-tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          </SpotlightCard>
        ))}
      </div>
    </div>
  );
}
