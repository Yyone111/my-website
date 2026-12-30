import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Skeleton from "./components/Skeleton";
import ChatWidget from "./components/ChatWidget";
import ClickRipple from "./components/ClickRipple";
import Sidebar from "./components/Sidebar";
import ScrollProgress from "./components/ScrollProgress";
import BackToTop from "./components/BackToTop";
import CommandPalette from "./components/CommandPalette";
import UiIcon from "./components/UiIcon";
import useDevicePerformance from "./hooks/useDevicePerformance";
import useFocusTrap from "./hooks/useFocusTrap";
import useTheme from "./hooks/useTheme";
import {
  pauseAllAnimations,
  resumeAllAnimations,
} from "./lib/animationScheduler";
import { BRAND_TEXT, NAV_ITEMS } from "./data";
import type { CSSProperties } from "react";

// 懒加载非关键 Canvas 组件，避免首屏阻塞
const ParticleField = lazy(() => import("./components/ParticleField"));
const Snowfall = lazy(() => import("./components/Snowfall"));
const CursorGlow = lazy(() => import("./components/CursorGlow"));
const AuroraBackground = lazy(() => import("./components/AuroraBackground"));

const Home = lazy(() => import("./pages/Home"));
const Projects = lazy(() => import("./pages/Projects"));
const Skills = lazy(() => import("./pages/Skills"));
const About = lazy(() => import("./pages/About"));
const TravelMap = lazy(() => import("./pages/TravelMap"));
const TravelAdmin = lazy(() => import("./pages/TravelAdmin"));
const Contact = lazy(() => import("./pages/Contact"));

const DEFAULT_ROUTE = "home";

type VeilPhase = "idle" | "in" | "out";

const routeFromHash = (): string => {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const key = raw.split("?")[0];
  return NAV_ITEMS.some((item) => item.key === key) ? key : DEFAULT_ROUTE;
};

const hashForRoute = (key: string): string => {
  const item = NAV_ITEMS.find((entry) => entry.key === key);
  return item ? item.hash : "#/";
};

const labelForRoute = (key: string): string => {
  const item = NAV_ITEMS.find((entry) => entry.key === key);
  return item ? item.label : "";
};

function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pendingRouteRef = useRef<string | null>(null);
  const [route, setRoute] = useState<string>(() =>
    typeof window === "undefined" ? DEFAULT_ROUTE : routeFromHash(),
  );
  const [veilPhase, setVeilPhase] = useState<VeilPhase>("idle");
  const [pendingLabel, setPendingLabel] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const perfTier = useDevicePerformance();
  const modalRef = useFocusTrap(isModalOpen);
  const { theme, toggleTheme } = useTheme();

  // 把设备档位同步到 html，供 CSS 做低端设备降级（禁用 backdrop-filter 等）
  useEffect(() => {
    document.documentElement.dataset.perf = perfTier;
    return () => {
      delete document.documentElement.dataset.perf;
    };
  }, [perfTier]);

  // 整屏转场遮罩覆盖期间暂停所有背景 Canvas 动画，转场结束恢复
  useEffect(() => {
    if (veilPhase === "idle") {
      resumeAllAnimations();
    } else {
      pauseAllAnimations();
    }
  }, [veilPhase]);

  /* ===== 路由与整屏转场 ===== */
  const navigate = useCallback(
    (next: string) => {
      if (veilPhase !== "idle") return;
      if (next === route) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      pendingRouteRef.current = next;
      setPendingLabel(labelForRoute(next));
      setIsNavOpen(false);
      setVeilPhase("in");
    },
    [route, veilPhase],
  );

  // 遮罩铺满后切换内容，再让遮罩退场
  useEffect(() => {
    if (veilPhase !== "in") return;
    const timer = setTimeout(() => {
      const next = pendingRouteRef.current;
      if (next && next !== route) {
        window.history.pushState(null, "", hashForRoute(next));
        setRoute(next);
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      pendingRouteRef.current = null;
      setVeilPhase("out");
    }, 200);
    return () => clearTimeout(timer);
  }, [veilPhase, route]);

  useEffect(() => {
    if (veilPhase !== "out") return;
    const timer = setTimeout(() => setVeilPhase("idle"), 250);
    return () => clearTimeout(timer);
  }, [veilPhase]);

  // 浏览器前进 / 后退、站内 hash 跳转同样走转场
  useEffect(() => {
    const handleRouteChange = () => {
      const next = routeFromHash();
      if (next === route) return;
      pendingRouteRef.current = next;
      setPendingLabel(labelForRoute(next));
      setVeilPhase((phase) => (phase === "idle" ? "in" : phase));
    };
    window.addEventListener("popstate", handleRouteChange);
    window.addEventListener("hashchange", handleRouteChange);
    return () => {
      window.removeEventListener("popstate", handleRouteChange);
      window.removeEventListener("hashchange", handleRouteChange);
    };
  }, [route]);

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isModalOpen]);

  // 路由变化时同步页面标题（便于多标签浏览、书签与历史记录识别）
  useEffect(() => {
    const label = labelForRoute(route);
    document.title = label ? `${label} · ${BRAND_TEXT}` : BRAND_TEXT;
  }, [route]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openQQ = useCallback(() => setIsModalOpen(true), []);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  // 缓存页面元素：导航 hover（setOpenDrop）等 App 内部状态变化不再重渲染整页
  const pageElement = useMemo(() => {
    switch (route) {
      case "projects":
        return <Projects />;
      case "skills":
        return <Skills />;
      case "about":
        return <About onNavigate={navigate} />;
      case "travel":
        return <TravelMap onNavigate={navigate} />;
      case "travel-admin":
        return <TravelAdmin onNavigate={navigate} />;
      case "contact":
        return <Contact onOpenQQ={openQQ} />;
      default:
        return <Home onNavigate={navigate} />;
    }
  }, [route, navigate, openQQ]);

  return (
    <>
      <div className="site-top-line">
        <div className="site-top-left">
          <span className="site-top-name" aria-label={BRAND_TEXT}>
            {BRAND_TEXT.split("").map((char, index) => (
              <span
                key={`${char}-${index}`}
                className="site-top-name-char"
                style={{ "--char-delay": `${index * 0.08}s` } as CSSProperties}
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </span>
          <div className="site-top-actions">
            <button
              type="button"
              className="site-top-icon-btn"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "切换到亮色主题" : "切换到暗色主题"
              }
              title={theme === "dark" ? "亮色主题" : "暗色主题"}
            >
              <UiIcon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <button
              type="button"
              className="site-top-icon-btn site-top-cmd-btn"
              onClick={openPalette}
              aria-label="打开命令面板"
              title="命令面板 (Ctrl/⌘ + K)"
            >
              <UiIcon name="search" />
              <span className="site-top-cmd-hint">⌘K</span>
            </button>
          </div>
        </div>
        <nav
          className={`icomat-nav icomat-nav-inline ${isNavOpen ? "is-open" : ""}`}
          aria-label="主导航"
        >
          <button
            type="button"
            className={`icomat-nav-toggle ${isNavOpen ? "is-open" : ""}`}
            aria-label={isNavOpen ? "收起导航" : "展开导航"}
            onClick={() => setIsNavOpen((prev) => !prev)}
          >
            <span className="icomat-nav-toggle-bar" />
            <span className="icomat-nav-toggle-bar" />
            <span className="icomat-nav-toggle-bar" />
          </button>

          <div className="icomat-nav-links">
            {NAV_ITEMS.filter((item) => !item.hidden).map((item) =>
              item.children?.length ? (
                <div
                  key={item.key}
                  className={`icomat-nav-drop ${
                    openDrop === item.key ? "is-open" : ""
                  } ${
                    route === item.key ||
                    item.children.some((child) => child.key === route)
                      ? "is-active-root"
                      : ""
                  }`}
                  onMouseEnter={() => setOpenDrop(item.key)}
                  onMouseLeave={() => setOpenDrop(null)}
                >
                  <button
                    type="button"
                    className={`icomat-nav-item is-drop ${
                      route === item.key ||
                      item.children.some((child) => child.key === route)
                        ? "is-active"
                        : ""
                    }`}
                    aria-current={
                      route === item.key ||
                      item.children.some((child) => child.key === route)
                        ? "page"
                        : undefined
                    }
                    aria-expanded={openDrop === item.key}
                    onClick={() => navigate(item.key)}
                  >
                    <span className="icomat-nav-text" aria-hidden="true">
                      <span>{item.label}</span>
                      <span>{item.label}</span>
                    </span>
                    <span className="icomat-nav-caret" aria-hidden="true">
                      ▾
                    </span>
                  </button>
                  <div
                    className="icomat-nav-drop-panel"
                    role="menu"
                    aria-label={`${item.label}子菜单`}
                  >
                    {item.children.map((child) => (
                      <button
                        key={child.key}
                        type="button"
                        role="menuitem"
                        className={`icomat-nav-drop-item ${
                          route === child.key ? "is-active" : ""
                        }`}
                        onClick={() => navigate(child.key)}
                      >
                        <span className="icomat-nav-text" aria-hidden="true">
                          <span>{child.label}</span>
                          <span>{child.label}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  key={item.key}
                  type="button"
                  className={`icomat-nav-item ${
                    item.key === "contact" ? "icomat-nav-item-cta" : ""
                  } ${route === item.key ? "is-active" : ""}`}
                  aria-current={route === item.key ? "page" : undefined}
                  onClick={() => navigate(item.key)}
                >
                  <span className="icomat-nav-text" aria-hidden="true">
                    <span>{item.label}</span>
                    <span>{item.label}</span>
                  </span>
                </button>
              ),
            )}
          </div>
        </nav>
      </div>

      <div
        className={`page-veil ${
          veilPhase === "in" ? "is-in" : veilPhase === "out" ? "is-out" : ""
        }`}
        aria-hidden="true"
      >
        <span className="veil-mist" />
        <span className="veil-label">
          {pendingLabel || labelForRoute(route)}
        </span>
      </div>

      <div
        id="qqModal"
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="QQ二维码"
        style={{ display: isModalOpen ? "block" : "none" }}
        onClick={(event) =>
          (event.target as HTMLElement).id === "qqModal" &&
          setIsModalOpen(false)
        }
      >
        <button
          type="button"
          className="close"
          aria-label="关闭对话框"
          onClick={() => setIsModalOpen(false)}
        >
          &times;
        </button>
        <img
          className="modal-content"
          id="qqImage"
          src="/static/img/qqnumber.jpg"
          alt="QQ二维码"
          loading="lazy"
          decoding="async"
        />
      </div>

      {perfTier !== "low" && (
        <Suspense fallback={null}>
          <AuroraBackground />
        </Suspense>
      )}
      {/* 光标光晕是额外的全屏 Canvas，仅高端设备开启，避免中端同时跑 3 个动画循环 */}
      {perfTier === "high" && (
        <Suspense fallback={null}>
          <CursorGlow />
        </Suspense>
      )}
      <ScrollProgress />
      <BackToTop />
      <ClickRipple />
      {perfTier !== "low" && (
        <Suspense fallback={null}>
          <ParticleField tier={perfTier} />
        </Suspense>
      )}
      {perfTier === "high" && (
        <Suspense fallback={null}>
          <Snowfall />
        </Suspense>
      )}

      <div className="yy-main" ref={rootRef}>
        <Sidebar onOpenQQ={openQQ} />

        <section className="yy-right">
          <div className="yy-content page-stage">
            <Suspense fallback={<Skeleton />}>{pageElement}</Suspense>
          </div>
        </section>
      </div>

      <ChatWidget />

      <CommandPalette
        open={paletteOpen}
        onOpen={openPalette}
        onClose={closePalette}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
      />
    </>
  );
}

export default App;
