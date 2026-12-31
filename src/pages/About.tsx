import type { CSSProperties } from "react";
import UiIcon from "../components/UiIcon";
import PageHeader from "../components/PageHeader";
import TextScramble from "../components/TextScramble";
import { MILESTONES } from "../data";

const PRINCIPLES = [
  {
    icon: "idea",
    title: "先想清楚再写",
    text: "把需求拆成能验证的小块，方案定下来再动手，避免返工。",
  },
  {
    icon: "code",
    title: "代码是写给人看的",
    text: "命名、分层、注释服务于后来者，也包括半年后的自己。",
  },
  {
    icon: "rocket",
    title: "交付要能被验证",
    text: "跑得起来、点得通、测得过的功能，才算真的做完。",
  },
];

interface AboutProps {
  onNavigate: (key: string) => void;
}

export default function About({ onNavigate }: AboutProps) {
  return (
    <div className="page-shell about-page">
      <PageHeader
        kicker="03 — ABOUT"
        title="关于我"
        desc="一个喜欢把界面做得顺手的全栈开发者。技术是手段，让东西好用才是目的。"
      />

      {/* 编辑部式大引文，作为整页的视觉锚点 */}
      <figure
        className="ab-quote reveal"
        style={{ "--i": 1 } as CSSProperties}
      >
        <span className="ab-quote-mark" aria-hidden="true">
          “
        </span>
        <blockquote>
          写给人看的代码，
          <em>做给人用的产品。</em>
        </blockquote>
        <figcaption>Code for humans · Products for people</figcaption>
      </figure>

      {/* 简介：左侧元信息栏 + 右侧正文，无卡片 */}
      <div className="ab-spread reveal" style={{ "--i": 2 } as CSSProperties}>
        <aside className="ab-aside">
          <div className="ab-aside-item">
            <span className="ab-aside-label">BASE</span>
            <span className="ab-aside-value">
              <UiIcon name="pin" /> ALLWORLD · Iceland
            </span>
          </div>
          <div className="ab-aside-item">
            <span className="ab-aside-label">MAIL</span>
            <span className="ab-aside-value">
              <UiIcon name="email" /> yangyao596@gmail.com
            </span>
          </div>
          <div className="ab-aside-item">
            <span className="ab-aside-label">HOURS</span>
            <span className="ab-aside-value">
              <UiIcon name="clock" /> 工作日 10:00 - 22:00
            </span>
          </div>
        </aside>

        <div className="ab-prose">
          <p className="ab-prose-lead">
            我是 Yy，目前专注 React / Vue 前端与 Node.js
            后端。日常在做的两件事：把复杂交互拆成清晰的组件，把零散需求整理成能上线的服务。
          </p>
          <p>
            喜欢折腾个人站点，从布局、动效到接口链路都自己动手。对性能与可维护性有执念，
            会为了一个过渡动画的缓动曲线反复调，也会为了首屏体积删掉半个依赖。
          </p>
        </div>
      </div>

      {/* 做事原则：三条编号宣言，竖线分隔，不是卡片 */}
      <section
        className="ab-principles reveal"
        style={{ "--i": 3 } as CSSProperties}
      >
        <header className="ab-subhead">
          <span className="ab-subhead-kicker">HOW I WORK</span>
          <h3 className="ab-subhead-title">做事原则</h3>
        </header>
        <ol className="ab-principle-list">
          {PRINCIPLES.map((item, index) => (
            <li
              className="ab-principle"
              key={item.title}
              style={{ "--pi": index } as CSSProperties}
            >
              <span className="ab-principle-no">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="ab-principle-icon">
                <UiIcon name={item.icon} />
              </span>
              <h4 className="ab-principle-title">{item.title}</h4>
              <p className="ab-principle-text">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 成长里程碑：年份在左的编年时间线，细分隔线 */}
      <section
        className="ab-timeline reveal"
        style={{ "--i": 4 } as CSSProperties}
      >
        <header className="ab-subhead">
          <span className="ab-subhead-kicker">TIMELINE</span>
          <h3 className="ab-subhead-title">成长里程碑</h3>
        </header>
        <ol className="ab-timeline-list">
          {MILESTONES.map((item, index) => (
            <li
              className="ab-milestone"
              key={item.period}
              style={{ "--mi": index } as CSSProperties}
            >
              <span className="ab-milestone-year">{item.period}</span>
              <div className="ab-milestone-body">
                <div className="ab-milestone-head">
                  <h4 className="ab-milestone-title">
                    <TextScramble text={item.title} speed={26} />
                  </h4>
                  <span className="ab-milestone-tag">{item.tag}</span>
                </div>
                <p className="ab-milestone-text">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 合作邀约：横向文字带 + 下划线链接，不用填充按钮 */}
      <section
        className="ab-cta reveal"
        style={{ "--i": 5 } as CSSProperties}
      >
        <div className="ab-cta-text">
          <span className="ab-cta-kicker">OPEN TO WORK</span>
          <h3 className="ab-cta-title">有想法想聊聊？</h3>
          <p className="ab-cta-desc">
            无论是合作、外包还是纯粹的技术交流，都欢迎直接找我。
          </p>
        </div>
        <button
          type="button"
          className="ab-cta-link"
          onClick={() => onNavigate("contact")}
        >
          联系我
          <span className="ab-cta-link-arrow">
            <UiIcon name="arrow" />
          </span>
        </button>
      </section>
    </div>
  );
}
