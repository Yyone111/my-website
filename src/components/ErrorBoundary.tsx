import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

/**
 * 全局错误边界组件
 * - 捕获子组件树中的渲染错误、生命周期错误和构造函数错误
 * - 显示友好的降级 UI，避免白屏
 * - 提供「重新加载」按钮让用户尝试恢复
 */

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // 上报到控制台（生产环境可接入监控）
    console.error("[ErrorBoundary] 捕获到组件错误:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="error-boundary-title">页面出了点问题</h2>
          <p className="error-boundary-desc">
            组件渲染时发生了意外错误，请尝试重新加载。
          </p>
          <button
            type="button"
            className="error-boundary-btn"
            onClick={this.handleReload}
          >
            重新加载
          </button>
          {import.meta.env.DEV && this.state.error && (
            <pre className="error-boundary-detail">
              {this.state.error.toString()}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
