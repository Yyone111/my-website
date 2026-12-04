import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 动态渐变边框
 * - 使用 conic-gradient 旋转产生流光边框效果
 * - 内部内容通过 children 传入
 * - 边框宽度、颜色可配置
 */
export default function GradientBorder({
  children,
  className = "",
  borderWidth = 2,
  borderRadius = 16,
}) {
  const reduced = usePrefersReducedMotion();

  return (
    <div
      className={`gradient-border-wrap ${reduced ? "is-reduced" : ""} ${className}`}
      style={{
        "--gb-width": `${borderWidth}px`,
        "--gb-radius": `${borderRadius}px`,
      }}
    >
      <span className="gradient-border-bg" aria-hidden="true" />
      <div className="gradient-border-content">{children}</div>
    </div>
  );
}
