import UiIcon from "../components/UiIcon";
import ScrollReveal from "../components/ScrollReveal";

interface ContactProps {
  onOpenQQ: () => void;
}

export default function Contact({ onOpenQQ }: ContactProps) {
  return (
    <div className="page-shell">
      {/* Hero 区域 */}
      <ScrollReveal>
        <section className="contact-hero">
          <p className="contact-hero-kicker">GET IN TOUCH</p>
          <h1 className="contact-hero-title">保持联系</h1>
          <p className="contact-hero-subtitle">
            无论是合作机会还是技术交流，都欢迎随时联系
          </p>
        </section>
      </ScrollReveal>

      {/* 主要联系方式 */}
      <ScrollReveal delay={100}>
        <section className="contact-methods">
          {/* 邮箱 */}
          <a
            href="mailto:yangyao596@gmail.com"
            className="contact-method-card"
          >
            <div className="contact-method-icon email-icon">
              <UiIcon name="email" />
            </div>
            <div className="contact-method-content">
              <h3>邮箱</h3>
              <p className="contact-method-value">yangyao596@gmail.com</p>
              <p className="contact-method-desc">
                合作、外包或技术交流，工作日 24h 内回复
              </p>
            </div>
            <span className="contact-method-action">
              写封邮件 <UiIcon name="arrow" />
            </span>
          </a>

          {/* QQ */}
          <button
            className="contact-method-card"
            onClick={onOpenQQ}
          >
            <div className="contact-method-icon qq-icon">
              <UiIcon name="chat" />
            </div>
            <div className="contact-method-content">
              <h3>QQ</h3>
              <p className="contact-method-value">扫码添加</p>
              <p className="contact-method-desc">
                即时沟通，扫码后直接发起对话
              </p>
            </div>
            <span className="contact-method-action">
              显示二维码 <UiIcon name="arrow" />
            </span>
          </button>

          {/* Bilibili */}
          <a
            href="https://space.bilibili.com/456713538"
            target="_blank"
            rel="noreferrer"
            className="contact-method-card"
          >
            <div className="contact-method-icon bili-icon">
              <UiIcon name="play" />
            </div>
            <div className="contact-method-content">
              <h3>哔哩哔哩</h3>
              <p className="contact-method-value">@杨尧的B站</p>
              <p className="contact-method-desc">
                日常记录、折腾过程与一些不太正经的分享
              </p>
            </div>
            <span className="contact-method-action">
              前往主页 <UiIcon name="arrow" />
            </span>
          </a>
        </section>
      </ScrollReveal>

      {/* 在线时间 */}
      <ScrollReveal delay={200}>
        <section className="contact-availability">
          <div className="availability-indicator">
            <span className="availability-dot"></span>
            <span className="availability-text">在线</span>
          </div>
          <div className="availability-info">
            <h4>工作日 10:00 - 22:00</h4>
            <p>其它时间消息可能延迟处理，看到会回</p>
          </div>
        </section>
      </ScrollReveal>

      {/* CTA 区域 */}
      <ScrollReveal delay={300}>
        <section className="contact-cta-section">
          <div className="contact-cta-bg"></div>
          <div className="contact-cta-inner">
            <p className="contact-cta-kicker">AVAILABLE FOR WORK</p>
            <h2 className="contact-cta-title">正在寻找新的合作机会</h2>
            <p className="contact-cta-desc">
              可以承接网站重构、性能优化与全栈小项目，也可以只是聊聊技术。
              右下角的小Y也能先回答一些关于站点与经历的问题。
            </p>
            <a
              className="contact-cta-button"
              href="mailto:yangyao596@gmail.com"
            >
              发送邮件
              <UiIcon name="arrow" />
            </a>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
