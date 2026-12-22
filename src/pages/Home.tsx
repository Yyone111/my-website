import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import TypeMotto from "../components/TypeMotto";
import ContributionGraph from "../components/ContributionGraph";
import NowCard from "../components/NowCard";
import MagneticButton from "../components/MagneticButton";
import ScrollReveal from "../components/ScrollReveal";
import MouseParallax from "../components/MouseParallax";
import ScrollMarquee from "../components/ScrollMarquee";
import GradientBorder from "../components/GradientBorder";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import { HERO_SLOGANS, STATS } from "../data";

const MARQUEE_ITEMS = [
  "REACT",
  "VITE",
  "TYPESCRIPT",
  "NODE.JS",
  "全栈开发",
  "保持热爱",
  "设计与交互",
  "慢慢来 比较快",
];

interface CountUpProps {
  value: string;
  reduced: boolean;
}

// 统计数值滚动：进入视口时从 0 递增到目标值，"∞" 等非数字原样输出
function CountUp({ value, reduced }: CountUpProps) {
  const match = String(value).match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (target === null) return undefined;
    const el = ref.current;
    if (!el) return undefined;

    if (reduced) {
      setCurrent(target);
      return undefined;
    }

    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1100;
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCurrent(Math.round(target * eased));
          if (progress < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target]);

  if (target === null) {
    return <p className="stat-value">{value}</p>;
  }

  return (
    <p className="stat-value" ref={ref}>
      {current}
      {suffix}
    </p>
  );
}

interface HomeProps {
  onNavigate: (key: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [typedText, setTypedText] = useState("");
  const [sloganIndex, setSloganIndex] = useState(0);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  const reduced = usePrefersReducedMotion();

  // 标题 3D 视差：跟随鼠标倾斜，缓动收敛；减少动效时不启用
  useEffect(() => {
    const el = titleRef.current;
    if (!el || reduced) return undefined;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const loop = () => {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      el.style.setProperty("--tilt-x", `${curX.toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${curY.toFixed(2)}deg`);

      if (Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const halfW = Math.max(1, window.innerWidth / 2);
      const halfH = Math.max(1, window.innerHeight / 2);
      const dx = (event.clientX - (rect.left + rect.width / 2)) / halfW;
      const dy = (event.clientY - (rect.top + rect.height / 2)) / halfH;
      targetY = Math.max(-1, Math.min(1, dx)) * 4.5;
      targetX = Math.max(-1, Math.min(1, dy)) * -3.5;
      wake();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      wake();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  // 打字机副标题：克制轮换，尊重 prefers-reduced-motion
  useEffect(() => {
    const current = HERO_SLOGANS[sloganIndex];

    if (reduced) {
      setTypedText(current.text);
      const timer = setTimeout(
        () => setSloganIndex((i) => (i + 1) % HERO_SLOGANS.length),
        4200,
      );
      return () => clearTimeout(timer);
    }

    setTypedText("");
    let charIndex = 0;
    let holdTimer = null;
    const typeTimer = setInterval(() => {
      charIndex += 1;
      setTypedText(current.text.slice(0, charIndex));
      if (charIndex >= current.text.length) {
        clearInterval(typeTimer);
        holdTimer = setTimeout(
          () => setSloganIndex((i) => (i + 1) % HERO_SLOGANS.length),
          2400,
        );
      }
    }, 110);

    return () => {
      clearInterval(typeTimer);
      if (holdTimer) clearTimeout(holdTimer);
    };
  }, [sloganIndex, reduced]);

  return (
    <div className="page-shell">
      <MouseParallax className="hero-parallax" intensity={8}>
        <section
          className="hero-landing reveal"
          style={{ "--i": 0 } as CSSProperties}
        >
          <p className="hero-kicker" data-depth="0.3">
            <span className="hero-kicker-dot" />
            全栈开发者 · 个人主页
          </p>
          <h1
            className="hero-landing-title"
            ref={titleRef}
            aria-label="Hello, I'm Yy"
            data-depth="0.5"
          >
            {"Hello, I'm ".split("").map((char, index) => (
              <span
                key={`pre-${index}`}
                className="title-char"
                style={{ "--char-i": index } as CSSProperties}
                aria-hidden="true"
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
            <span
              className="gradientText title-char"
              style={{ "--char-i": 10 } as CSSProperties}
            >
              Y
            </span>
            <span
              className="title-char"
              style={{ "--char-i": 11 } as CSSProperties}
            >
              y
            </span>
          </h1>
          <p className="hero-landing-subtitle typewriter-line" data-depth="0.2">
            <span className={HERO_SLOGANS[sloganIndex].accent}>
              {typedText}
            </span>
            <span className="typewriter-caret" aria-hidden="true" />
          </p>
          <div className="hero-actions" data-depth="0.4">
            <MagneticButton
              className="hero-btn"
              onClick={() => onNavigate("projects")}
            >
              <UiIcon name="rocket" className="hero-btn-icon" /> 查看作品
            </MagneticButton>
            <MagneticButton
              className="hero-btn hero-btn-secondary"
              onClick={() => onNavigate("about")}
            >
              <UiIcon name="pin" className="hero-btn-icon" /> 我的足迹
            </MagneticButton>
          </div>
        </section>
      </MouseParallax>

      <div className="stats-bar" data-depth="0.15">
        {STATS.map((stat, index) => (
          <div className="stat-item" key={stat.label}>
            <CountUp value={stat.value} reduced={reduced} />
            <p className="stat-label">{stat.label}</p>
            {index < STATS.length - 1 && <div className="stat-divider" />}
          </div>
        ))}
      </div>

      <ScrollMarquee items={MARQUEE_ITEMS} />

      <ScrollReveal delay={100}>
        <GradientBorder className="motto-glow-border" borderRadius={26}>
          <div className="motto-anchor">
            <TypeMotto />
            <NowCard />
          </div>
        </GradientBorder>
      </ScrollReveal>

      <ScrollReveal delay={150}>
        <ContributionGraph />
      </ScrollReveal>
    </div>
  );
}
