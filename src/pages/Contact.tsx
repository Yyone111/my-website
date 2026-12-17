import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";

interface ContactProps {
  onOpenQQ: () => void;
}

export default function Contact({ onOpenQQ }: ContactProps) {
  return (
    <div className="page-shell contact-page">
      <PageHeader
        kicker="05 — CONTACT"
        title="保持联系"
        desc="无论是合作机会还是技术交流，都欢迎随时联系。工作日通常在 24 小时内回复。"
      />

      {/* 三种联系方式：紧凑三列小卡 */}
      <section className="contact-channels">
        <a
          href="mailto:yangyao596@gmail.com"
          className="contact-channel reveal"
          style={{ "--i": 1 } as CSSProperties}
        >
          <span className="contact-channel-icon contact-channel-icon-email">
            <UiIcon name="email" />
          </span>
          <div className="contact-channel-body">
            <h3>邮箱</h3>
            <p className="contact-channel-value">yangyao596@gmail.com</p>
            <p className="contact-channel-desc">
              合作、外包或技术交流，工作日 24h 内回复
            </p>
          </div>
          <span className="contact-channel-action">
            写封邮件 <UiIcon name="arrow" />
          </span>
        </a>

        <button
          type="button"
          className="contact-channel reveal"
          style={{ "--i": 2 } as CSSProperties}
          onClick={onOpenQQ}
        >
          <span className="contact-channel-icon contact-channel-icon-qq">
            <UiIcon name="chat" />
          </span>
          <div className="contact-channel-body">
            <h3>QQ</h3>
            <p className="contact-channel-value">扫码添加</p>
            <p className="contact-channel-desc">即时沟通，扫码后直接发起对话</p>
          </div>
          <span className="contact-channel-action">
            显示二维码 <UiIcon name="arrow" />
          </span>
        </button>

        <a
          href="https://space.bilibili.com/456713538"
          target="_blank"
          rel="noreferrer"
          className="contact-channel reveal"
          style={{ "--i": 3 } as CSSProperties}
        >
          <span className="contact-channel-icon contact-channel-icon-bili">
            <UiIcon name="play" />
          </span>
          <div className="contact-channel-body">
            <h3>哔哩哔哩</h3>
            <p className="contact-channel-value">@杨尧的B站</p>
            <p className="contact-channel-desc">
              日常记录、折腾过程与一些不太正经的分享
            </p>
          </div>
          <span className="contact-channel-action">
            前往主页 <UiIcon name="arrow" />
          </span>
        </a>
      </section>

      {/* 在线状态 + 合作邀约：一窄一宽组合，避免整页堆叠超长卡片 */}
      <div className="contact-bottom">
        <section
          className="contact-status-card reveal"
          style={{ "--i": 4 } as CSSProperties}
        >
          <div className="availability-indicator">
            <span className="availability-dot" />
            <span className="availability-text">在线</span>
          </div>
          <h4>工作日 10:00 - 22:00</h4>
          <p>其它时间消息可能延迟处理，看到会回</p>
        </section>

        <section
          className="contact-cta-card reveal"
          style={{ "--i": 5 } as CSSProperties}
        >
          <div className="contact-cta-card-body">
            <p className="contact-cta-kicker">AVAILABLE FOR WORK</p>
            <h2>正在寻找新的合作机会</h2>
            <p className="contact-cta-desc">
              可以承接网站重构、性能优化与全栈小项目，也可以只是聊聊技术。
              右下角的小Y也能先回答一些关于站点与经历的问题。
            </p>
          </div>
          <a
            className="contact-cta-button"
            href="mailto:yangyao596@gmail.com"
          >
            发送邮件
            <UiIcon name="arrow" />
          </a>
        </section>
      </div>
    </div>
  );
}
