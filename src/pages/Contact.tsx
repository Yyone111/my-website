import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";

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

export default function Contact({ onOpenQQ }: ContactProps) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    let next: CopyState = "done";
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      next = "fail";
    }
    setCopyState(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState("idle"), 1800);
  };

  return (
    <div className="page-shell contact-page ct-page">
      <PageHeader
        kicker="05 — CONTACT"
        title="保持联系"
        desc="无论是合作机会还是技术交流，都欢迎随时联系。工作日通常在 24 小时内回复。"
      />

      {/* 一封信：纸张 + 邮票 + 邮戳，替代原来的卡片拼贴 */}
      <article className="ct-letter reveal" style={{ "--i": 1 } as CSSProperties}>
        <header className="ct-letter-head">
          <div className="ct-letter-address">
            <span className="ct-letter-to">To: 正在看这段文字的你</span>
            <span className="ct-letter-from">FROM · YANG YAO · 2026</span>
          </div>
          <span className="ct-letter-stamp" aria-hidden="true">
            <span className="ct-letter-stamp-inner">
              <UiIcon name="email" />
              <small>SINCE 2023</small>
            </span>
          </span>
          <span className="ct-letter-postmark" aria-hidden="true">
            YANGYAO · PERSONAL SITE
          </span>
        </header>

        <h3 className="ct-letter-title">
          写封邮件，
          <br />
          聊聊你的想法。
        </h3>

        <p className="ct-letter-body">
          合作、外包或技术交流都欢迎，描述得越具体，回复会越有用。工作日通常在
          24 小时内回复。
        </p>

        <button
          type="button"
          className={`ct-letter-mail is-${copyState}`}
          onClick={handleCopy}
          aria-label={`复制邮箱地址 ${EMAIL}`}
        >
          <span className="ct-letter-mail-text">{EMAIL}</span>
          <span
            className="ct-letter-mail-copy"
            role="status"
            aria-live="polite"
          >
            {COPY_LABEL[copyState]}
          </span>
        </button>

        <footer className="ct-letter-foot">
          <a className="ct-letter-cta" href={`mailto:${EMAIL}`}>
            打开邮件应用
            <UiIcon name="arrow" />
          </a>
          <span className="ct-letter-sign">— Yy</span>
        </footer>
      </article>

      {/* 其他方式：编辑式文字链接，细分隔线 */}
      <div className="ct-elsewhere reveal" style={{ "--i": 2 } as CSSProperties}>
        <span className="ct-elsewhere-label">ELSEWHERE</span>
        <button
          type="button"
          className="ct-elsewhere-link"
          onClick={onOpenQQ}
        >
          <UiIcon name="chat" />
          QQ
          <span>扫码添加 · 即时沟通</span>
        </button>
        <a
          className="ct-elsewhere-link"
          href="https://space.bilibili.com/456713538"
          target="_blank"
          rel="noreferrer"
        >
          <UiIcon name="play" />
          哔哩哔哩
          <span>@杨尧的B站 · 日常与折腾</span>
        </a>
      </div>

      {/* 页脚状态：一行文字说明 */}
      <div className="ct-footnote reveal" style={{ "--i": 3 } as CSSProperties}>
        <span className="availability-indicator">
          <span className="availability-dot" />
          <span className="availability-text">在线</span>
        </span>
        <span className="ct-footnote-hours">工作日 10:00 - 22:00</span>
        <span className="ct-footnote-sep" aria-hidden="true">
          /
        </span>
        <span className="ct-footnote-text">
          正在寻找新的合作机会 —— 可承接网站重构、性能优化与全栈小项目，也欢迎只是聊聊技术。
        </span>
      </div>
    </div>
  );
}
