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

      {/* 一句话主张：紧凑的引文条，替代原来占满屏的滚动缩放大标题 */}
      <figure
        className="about-quote reveal"
        style={{ "--i": 1 } as CSSProperties}
      >
        <blockquote>写给人看的代码，做给人用的产品。</blockquote>
        <figcaption>Code for humans · Products for people</figcaption>
      </figure>

      <div className="about-layout">
        <section
          className="function-card about-intro reveal"
          style={{ "--i": 2 } as CSSProperties}
        >
          <header className="card-header">
            <span className="card-icon">
              <UiIcon name="idea" />
            </span>
            <h3 className="card-title">简介</h3>
          </header>
          <div className="about-story">
            <p>
              我是 Yy，目前专注 React / Vue 前端与 Node.js
              后端。日常在做的两件事：把复杂交互拆成清晰的组件，把零散需求整理成能上线的服务。
            </p>
            <p>
              喜欢折腾个人站点，从布局、动效到接口链路都自己动手。对性能与可维护性有执念，
              会为了一个过渡动画的缓动曲线反复调，也会为了首屏体积删掉半个依赖。
            </p>
          </div>
          <div className="about-facts about-facts-standalone">
            <span>
              <UiIcon name="pin" /> ALLWORLD · Iceland
            </span>
            <span>
              <UiIcon name="email" /> yangyao596@gmail.com
            </span>
            <span>
              <UiIcon name="clock" /> 工作日 10:00 - 22:00
            </span>
          </div>
        </section>

        <section
          className="function-card about-cta reveal"
          style={{ "--i": 3 } as CSSProperties}
        >
          <p className="page-head-kicker">OPEN TO WORK</p>
          <h4 className="about-cta-title">有想法想聊聊？</h4>
          <p className="about-cta-text">
            无论是合作、外包还是纯粹的技术交流，都欢迎直接找我。
          </p>
          <button
            type="button"
            className="hero-btn"
            onClick={() => onNavigate("contact")}
          >
            联系我 <UiIcon name="arrow" className="hero-btn-icon" />
          </button>
        </section>
      </div>

      {/* 做事原则：三列卡片 */}
      <section className="about-principles-grid">
        {PRINCIPLES.map((item, index) => (
          <div
            className="function-card principle-card reveal"
            style={{ "--i": 4 + index } as CSSProperties}
            key={item.title}
          >
            <span className="principle-icon">
              <UiIcon name={item.icon} />
            </span>
            <div className="principle-body">
              <h4 className="principle-title">{item.title}</h4>
              <p className="principle-text">{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section
        className="function-card about-milestones reveal"
        style={{ "--i": 7 } as CSSProperties}
      >
        <header className="card-header">
          <span className="card-icon">
            <UiIcon name="chart" />
          </span>
          <h3 className="card-title">成长里程碑</h3>
        </header>
        <ol className="milestone-list">
          {MILESTONES.map((item, index) => (
            <li
              className="milestone-item"
              key={item.period}
              style={{ "--mi": index } as CSSProperties}
            >
              <span className="milestone-dot" aria-hidden="true" />
              <div className="milestone-body">
                <div className="milestone-head">
                  <span className="milestone-period">{item.period}</span>
                  <h4 className="milestone-title">
                    <TextScramble text={item.title} speed={26} />
                  </h4>
                  <span className="milestone-tag">{item.tag}</span>
                </div>
                <p className="milestone-text">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
