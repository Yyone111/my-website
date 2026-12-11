import UiIcon from "./UiIcon";
import {
  CONTACT_ITEMS,
  PROFILE_HIGHLIGHTS,
  STACK_FOCUS,
  TAGS,
} from "../data";

interface SidebarProps {
  onOpenQQ: () => void;
}

interface ContactItem {
  label: string;
  value: string;
  type: string;
  href?: string;
}

export default function Sidebar({ onOpenQQ }: SidebarProps) {
  return (
    <aside className="yy-left">
      <div className="profile-card">
        <div className="avatar-container">
          <img
            src="/static/img/head.jpg"
            alt="Yy"
            className="avatar"
            decoding="async"
          />
          <div className="emoji-badge emoji-1">
            <UiIcon name="spark" className="badge-icon" />
          </div>
          <div className="emoji-badge emoji-2">
            <UiIcon name="code" className="badge-icon" />
          </div>
        </div>

        <div className="info-item">
          <a
            href="https://cn.gullmap.com/is"
            target="_blank"
            rel="noreferrer"
          >
            <span className="info-icon">
              <UiIcon name="pin" />
            </span>
            <span>ALLWORLD • Iceland</span>
          </a>
        </div>

        <div>
          <a
            href="https://space.bilibili.com/456713538"
            className="domain"
            target="_blank"
            rel="noreferrer"
          >
            <img
              src="https://www.bilibili.com/favicon.ico"
              alt="Bilibili"
              loading="lazy"
              decoding="async"
              style={{
                width: "30px",
                height: "30px",
                verticalAlign: "middle",
              }}
            />
          </a>
          <button
            type="button"
            className="domain"
            onClick={onOpenQQ}
            style={{
              background: "transparent",
              border: "none",
              padding: "5px",
            }}
            aria-label="打开QQ二维码"
          >
            <img
              src="/static/img/qq.ico"
              alt="QQ"
              loading="lazy"
              decoding="async"
              style={{
                width: "30px",
                height: "30px",
                verticalAlign: "middle",
                cursor: "pointer",
              }}
            />
          </button>
        </div>

        <h3 className="title">快速联系</h3>
        <div className="left-contact-list">
          {CONTACT_ITEMS.map((item: ContactItem) => {
            const content = (
              <>
                <span className="left-contact-icon">
                  <UiIcon name={item.type} />
                </span>
                <span className="left-contact-label">{item.label}</span>
                <span className="left-contact-value">{item.value}</span>
              </>
            );

            if (item.href) {
              return (
                <a
                  key={item.label}
                  className="left-contact-item"
                  href={item.href}
                >
                  {content}
                </a>
              );
            }

            return (
              <div key={item.label} className="left-contact-item">
                {content}
              </div>
            );
          })}
        </div>

        <h3 className="title">个人标签</h3>
        <div className="tags">
          {TAGS.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>

        <h3 className="title">个人简介</h3>
        <div className="left-highlight-list">
          {PROFILE_HIGHLIGHTS.map((item) => (
            <p key={item} className="left-highlight-item">
              <span className="left-highlight-icon">
                <UiIcon name="check" />
              </span>
              {item}
            </p>
          ))}
        </div>

        <h3 className="title">技术栈方向</h3>
        <div className="stack-focus-list">
          {STACK_FOCUS.map((item) => (
            <span key={item} className="stack-focus-tag">
              {item}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
