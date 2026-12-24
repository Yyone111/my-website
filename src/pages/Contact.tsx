import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";
import SpotlightCard from "../components/SpotlightCard";
import useTiltCards from "../hooks/useTiltCards";

interface ContactProps {
  onOpenQQ: () => void;
}

const EMAIL = "yangyao596@gmail.com";

type CopyState = "idle" | "done" | "fail";

const COPY_LABEL: Record<CopyState, string> = {
  idle: "点击复制",
  done: "已复制",
  fail: "复制失败",
};

// 打字机效果 Hook
function useTypewriter(text: string, speed = 80, delay = 300) {
  const [displayText, setDisplayText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    setDisplayText("");
    setIsComplete(false);
    let index = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const startTyping = () => {
      const type = () => {
        if (index < text.length) {
          setDisplayText(text.slice(0, index + 1));
          index++;
          timeoutId = setTimeout(type, speed);
        } else {
          setIsComplete(true);
        }
      };
      type();
    };

    timeoutId = setTimeout(startTyping, delay);

    return () => clearTimeout(timeoutId);
  }, [text, speed, delay]);

  return { displayText, isComplete };
}

// 撒花粒子
interface Confetti {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  color: string;
  rotation: number;
}

export default function Contact({ onOpenQQ }: ContactProps) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [confetti, setConfetti] = useState<Confetti[]>([]);
  const timerRef = useRef<number | null>(null);
  const tiltRef = useTiltCards();
  const copyBtnRef = useRef<HTMLButtonElement>(null);

  const { displayText, isComplete } = useTypewriter(
    "写封邮件，聊聊你的想法",
    100,
    500,
  );

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // 撒花动画
  const spawnConfetti = useCallback(() => {
    const btn = copyBtnRef.current;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const colors = ["#4f7cff", "#ff6b9d", "#ffd93d", "#6bcf7f", "#a855f7"];
    const particles: Confetti[] = [];

    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.5;
      const velocity = 80 + Math.random() * 120;
      // 预计算目标位置（使用 JS 的 cos/sin）
      const targetX = centerX + Math.cos(angle) * velocity;
      const targetY = centerY + Math.sin(angle) * velocity - 40; // 稍微向上偏移

      particles.push({
        id: Date.now() + i,
        x: centerX,
        y: centerY,
        targetX,
        targetY,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 720 - 360,
      });
    }

    setConfetti(particles);

    // 动画结束后清除
    setTimeout(() => setConfetti([]), 1200);
  }, []);

  const handleCopy = async () => {
    let next: CopyState = "done";
    try {
      await navigator.clipboard.writeText(EMAIL);
      spawnConfetti();
    } catch {
      next = "fail";
    }
    setCopyState(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState("idle"), 1800);
  };

  return (
    <div className="page-shell contact-page" ref={tiltRef}>
      <PageHeader
        kicker="05 — CONTACT"
        title="保持联系"
        desc="无论是合作机会还是技术交流，都欢迎随时联系。工作日通常在 24 小时内回复。"
      />

      <div className="contact-bento">
        {/* 主卡：鼠标追光 + 复制名片 */}
        <SpotlightCard
          as="section"
          className="contact-mail-card reveal"
          style={{ "--i": 1 } as CSSProperties}
          lightColor="rgba(79, 124, 255, 0.16)"
          lightSize={460}
        >
          <div className="contact-mail-top">
            <span className="contact-mail-icon">
              <UiIcon name="email" />
            </span>
            <span className="contact-mail-kicker">首选方式 · EMAIL</span>
          </div>

          <h3 className="contact-mail-title contact-mail-title-typewriter">
            {displayText}
            {!isComplete && <span className="typewriter-cursor">|</span>}
          </h3>

          <button
            ref={copyBtnRef}
            type="button"
            className={`contact-mail-address is-${copyState}`}
            onClick={handleCopy}
            aria-label={`复制邮箱地址 ${EMAIL}`}
          >
            <span className="contact-mail-address-text">{EMAIL}</span>
            <span
              className="contact-mail-copy"
              role="status"
              aria-live="polite"
            >
              {COPY_LABEL[copyState]}
            </span>
          </button>

          <p className="contact-mail-desc">
            合作、外包或技术交流都欢迎，描述得越具体，回复会越有用。
          </p>

          <a className="contact-mail-cta" href={`mailto:${EMAIL}`}>
            打开邮件应用
            <UiIcon name="arrow" />
          </a>
        </SpotlightCard>

        {/* 侧栏：两个社交入口，竖版小卡填满高度 */}
        <div className="contact-side">
          <button
            type="button"
            className="contact-side-card contact-side-card-qq reveal tilt-card"
            style={{ "--i": 2 } as CSSProperties}
            onClick={onOpenQQ}
          >
            <span className="contact-side-top">
              <span className="contact-side-icon">
                <UiIcon name="chat" />
              </span>
              <span className="contact-side-arrow">
                <UiIcon name="arrow" />
              </span>
            </span>
            <span className="contact-side-body">
              <span className="contact-side-label">QQ</span>
              <span className="contact-side-value">
                扫码添加，即时沟通，扫码后直接发起对话
              </span>
            </span>
            <span className="contact-card-glow" aria-hidden="true" />
          </button>

          <a
            className="contact-side-card contact-side-card-bili reveal tilt-card"
            style={{ "--i": 3 } as CSSProperties}
            href="https://space.bilibili.com/456713538"
            target="_blank"
            rel="noreferrer"
          >
            <span className="contact-side-top">
              <span className="contact-side-icon">
                <UiIcon name="play" />
              </span>
              <span className="contact-side-arrow">
                <UiIcon name="arrow" />
              </span>
            </span>
            <span className="contact-side-body">
              <span className="contact-side-label">哔哩哔哩</span>
              <span className="contact-side-value">
                @杨尧的B站，日常记录、折腾过程与一些不太正经的分享
              </span>
            </span>
            <span className="contact-card-glow" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* 底部横条：在线状态 + 合作状态，一行读完 */}
      <section
        className="contact-strip reveal"
        style={{ "--i": 4 } as CSSProperties}
      >
        <div className="contact-strip-status">
          <span className="availability-indicator availability-indicator-pulse">
            <span className="availability-dot">
              <span className="availability-dot-inner" />
              <span className="availability-dot-ping" />
            </span>
            <span className="availability-text">在线</span>
          </span>
          <span className="contact-strip-hours">工作日 10:00 - 22:00</span>
        </div>
        <p className="contact-strip-text">
          正在寻找新的合作机会 ——
          可承接网站重构、性能优化与全栈小项目，也欢迎只是聊聊技术。
        </p>
        <a className="contact-strip-cta" href={`mailto:${EMAIL}`}>
          发送邮件
          <UiIcon name="arrow" />
        </a>
      </section>

      {/* 撒花粒子层 */}
      {confetti.length > 0 && (
        <div className="confetti-layer" aria-hidden="true">
          {confetti.map((particle) => (
            <span
              key={particle.id}
              className="confetti-particle"
              style={
                {
                  "--start-x": `${particle.x}px`,
                  "--start-y": `${particle.y}px`,
                  "--end-x": `${particle.targetX}px`,
                  "--end-y": `${particle.targetY}px`,
                  "--color": particle.color,
                  "--rotation": `${particle.rotation}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
