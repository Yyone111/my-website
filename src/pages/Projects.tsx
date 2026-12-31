import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";
import TextScramble from "../components/TextScramble";
import useTiltCards from "../hooks/useTiltCards";
import { PROJECTS } from "../data";

const ALL = "全部";

export default function Projects() {
  const [active, setActive] = useState<string>(ALL);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const tiltRef = useTiltCards();
  const gridRef = useRef<HTMLDivElement>(null);
  // 切换筛选的延时器 / 涟漪定时器，卸载时统一清理，避免泄漏与卸载后 setState
  const transitionTimerRef = useRef(0);
  const rippleTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      window.clearTimeout(transitionTimerRef.current);
      rippleTimersRef.current.forEach((id) => window.clearTimeout(id));
      rippleTimersRef.current = [];
    };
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

      // 先让现有卡片飞出
      const cards = gridRef.current?.querySelectorAll(".project-card");
      cards?.forEach((card, i) => {
        (card as HTMLElement).style.setProperty("--exit-delay", `${i * 30}ms`);
        card.classList.add("is-exiting");
      });

      // 等待飞出动画完成后切换（先清掉上一轮未执行的定时器）
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = window.setTimeout(() => {
        setActive(category);
        setIsTransitioning(false);
      }, 200);
    },
    [active, isTransitioning],
  );

  // 光标追踪渐变效果
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    let rafId = 0;
    let lastEvent: PointerEvent | null = null;

    // rAF 节流：同一帧内只处理最后一次指针事件，避免高频读取布局
    const handlePointerMove = (e: PointerEvent) => {
      lastEvent = e;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const ev = lastEvent;
        lastEvent = null;
        if (!ev) return;

        const card = (ev.target as HTMLElement).closest(
          ".project-card-interactive",
        );
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) / rect.width) * 100;
        const y = ((ev.clientY - rect.top) / rect.height) * 100;

        (card as HTMLElement).style.setProperty("--cursor-x", `${x}%`);
        (card as HTMLElement).style.setProperty("--cursor-y", `${y}%`);
      });
    };

    // 点击涟漪效果
    const handleClick = (e: MouseEvent) => {
      const card = (e.target as HTMLElement).closest(
        ".project-card-interactive",
      );
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height);

      const ripple = document.createElement("span");
      ripple.className = "project-card-ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x - size / 2}px`;
      ripple.style.top = `${y - size / 2}px`;

      card.appendChild(ripple);

      // 动画结束后移除
      const timerId = window.setTimeout(() => {
        ripple.remove();
        rippleTimersRef.current = rippleTimersRef.current.filter(
          (id) => id !== timerId,
        );
      }, 600);
      rippleTimersRef.current.push(timerId);
    };

    grid.addEventListener("pointermove", handlePointerMove, { passive: true });
    grid.addEventListener("click", handleClick);
    return () => {
      cancelAnimationFrame(rafId);
      grid.removeEventListener("pointermove", handlePointerMove);
      grid.removeEventListener("click", handleClick);
    };
  }, [active]);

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
            onClick={() => handleCategoryChange(category)}
            disabled={isTransitioning}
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

      <div
        className="projects-grid projects-page-grid"
        ref={gridRef}
        key={active}
      >
        {list.map((project, index) => (
          <article
            key={project.key}
            className="project-card tilt-card project-card-interactive"
            style={
              {
                "--i": index,
              } as CSSProperties
            }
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
                {/* 光标追踪渐变层 */}
                <span className="project-cursor-glow" aria-hidden="true" />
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
                  {project.tags.map((tag, tagIndex) => (
                    <span
                      key={tag}
                      className="project-tag-animated"
                      style={
                        {
                          "--tag-delay": `${tagIndex * 80}ms`,
                        } as CSSProperties
                      }
                    >
                      {tag}
                    </span>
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
