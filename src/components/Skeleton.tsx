/**
 * 骨架屏加载组件
 * - 用于页面懒加载时的占位显示
 * - 模拟内容布局，减少视觉跳动
 * - 带呼吸动画效果
 */

interface SkeletonProps {
  type?: "page" | "card";
}

export default function Skeleton({ type = "page" }: SkeletonProps) {
  if (type === "card") {
    return (
      <div className="skeleton-card" aria-busy="true" aria-label="加载中">
        <div className="skeleton-line skeleton-line-short" />
        <div className="skeleton-line" />
        <div className="skeleton-line" />
        <div className="skeleton-line skeleton-line-short" />
      </div>
    );
  }

  return (
    <div className="skeleton-page" aria-busy="true" aria-label="页面加载中">
      <div className="skeleton-header">
        <div className="skeleton-line skeleton-line-title" />
        <div className="skeleton-line skeleton-line-subtitle" />
      </div>
      <div className="skeleton-body">
        <div className="skeleton-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-line skeleton-line-short" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
