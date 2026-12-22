import type { CSSProperties, ReactNode } from "react";
import TextScramble from "./TextScramble";

/**
 * 通用页面头部
 * - kicker（编号 + 英文标签）+ 标题 + 描述
 * - kicker 悬停时播放故障解码动画，标题悬停时逐字错峰浮动
 * - children 可插入额外内容（如标签列表）
 */

interface PageHeaderProps {
  kicker: string;
  title: string;
  desc: string;
  children?: ReactNode;
}

export default function PageHeader({
  kicker,
  title,
  desc,
  children,
}: PageHeaderProps) {
  return (
    <header className="page-head reveal" style={{ "--i": 0 } as CSSProperties}>
      <p className="page-head-kicker">
        <TextScramble text={kicker} />
      </p>
      <h2 className="page-head-title" aria-label={title}>
        {Array.from(title).map((char, index) => (
          <span
            key={`${char}-${index}`}
            className="page-head-title-char"
            style={{ "--ci": index } as CSSProperties}
            aria-hidden="true"
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </h2>
      <p className="page-head-desc">{desc}</p>
      {children}
    </header>
  );
}
