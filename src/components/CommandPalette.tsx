import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import UiIcon from "./UiIcon";
import useFocusTrap from "../hooks/useFocusTrap";
import { NAV_ITEMS } from "../data";

/**
 * 命令面板（⌘K / Ctrl+K）
 * - 快速跳转页面 + 快捷操作（切换主题、复制邮箱、回到顶部）
 * - 输入关键词实时过滤，↑↓ 选择、↵ 执行、Esc 关闭
 * - 非输入态下按 "/" 也能打开
 * - 点击遮罩关闭；打开时锁定页面滚动
 */

interface CommandPaletteProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onNavigate: (key: string) => void;
  onToggleTheme: () => void;
}

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: string;
  keywords: string;
  run: () => void;
}

const EMAIL = "yangyao596@gmail.com";

export default function CommandPalette({
  open,
  onOpen,
  onClose,
  onNavigate,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef(0);
  // 焦点陷阱：Tab 循环留在面板内，关闭时把焦点还给触发元素
  const trapRef = useFocusTrap(open);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1800);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(toastTimerRef.current);
  }, []);

  // 全局快捷键：⌘K / Ctrl+K 切换，非输入态 "/" 打开，Esc 关闭
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isModK =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isModK) {
        event.preventDefault();
        if (open) onClose();
        else onOpen();
        return;
      }

      if (event.key === "Escape" && open) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "/" && !open) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          target?.isContentEditable
        ) {
          return;
        }
        event.preventDefault();
        onOpen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpen, onClose]);

  // 打开时：重置输入、聚焦、锁定滚动
  useEffect(() => {
    if (!open) return undefined;

    setQuery("");
    setActiveIndex(0);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const pages: Command[] = NAV_ITEMS.filter((item) => !item.hidden).map(
      (item) => ({
        id: `nav-${item.key}`,
        label: `前往 ${item.label}`,
        hint: item.hash,
        icon: "arrow",
        keywords: `${item.label} ${item.key} page`,
        run: () => onNavigate(item.key),
      }),
    );

    return [
      ...pages,
      {
        id: "theme",
        label: "切换主题",
        hint: "亮 / 暗",
        icon: "sun",
        keywords: "theme dark light 主题 暗色 亮色 夜间 模式",
        run: onToggleTheme,
      },
      {
        id: "copy-email",
        label: "复制邮箱",
        hint: EMAIL,
        icon: "email",
        keywords: "email mail 邮箱 复制 contact 联系",
        run: () => {
          if (!navigator.clipboard?.writeText) {
            showToast("当前环境不支持自动复制");
            return;
          }
          navigator.clipboard
            .writeText(EMAIL)
            .then(() => showToast("已复制邮箱"))
            .catch(() => showToast("复制失败，请手动复制"));
        },
      },
      {
        id: "back-to-top",
        label: "回到顶部",
        hint: "↑",
        icon: "arrow",
        keywords: "top scroll 顶部 回到顶部 置顶",
        run: () => window.scrollTo({ top: 0, behavior: "smooth" }),
      },
    ];
  }, [onNavigate, onToggleTheme, showToast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) =>
      `${cmd.label} ${cmd.keywords}`.toLowerCase().includes(q),
    );
  }, [commands, query]);

  // 过滤后选中项越界时回到第一项
  useEffect(() => {
    setActiveIndex((prev) => (prev >= filtered.length ? 0 : prev));
  }, [filtered.length]);

  const runCommand = useCallback(
    (cmd: Command) => {
      onClose();
      cmd.run();
    },
    [onClose],
  );

  const handleInputKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev + 1) % filtered.length : 0,
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (event.key === "Enter") {
        event.preventDefault();
        const cmd = filtered[activeIndex];
        if (cmd) runCommand(cmd);
      }
    },
    [filtered, activeIndex, runCommand],
  );

  return (
    <>
      {open && (
        <div
          className="cmd-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="命令面板"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div className="cmd-panel" ref={trapRef}>
            <div className="cmd-input-row">
              <span className="cmd-input-icon">
                <UiIcon name="search" />
              </span>
              <input
                ref={inputRef}
                className="cmd-input"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="输入页面或操作，例如：作品 / 主题 / 邮箱"
                aria-label="搜索命令"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="cmd-esc">ESC</kbd>
            </div>

            {filtered.length > 0 ? (
              <ul className="cmd-list" role="listbox" aria-label="可用命令">
                {filtered.map((cmd, index) => (
                  <li
                    key={cmd.id}
                    role="option"
                    aria-selected={index === activeIndex}
                  >
                    <button
                      type="button"
                      className={`cmd-item ${index === activeIndex ? "is-active" : ""}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => runCommand(cmd)}
                    >
                      <span className="cmd-item-icon">
                        <UiIcon name={cmd.icon} />
                      </span>
                      <span className="cmd-item-label">{cmd.label}</span>
                      {cmd.hint && (
                        <span className="cmd-item-hint">{cmd.hint}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cmd-empty">
                没有匹配的命令，试试「作品」「主题」或「邮箱」
              </p>
            )}

            <div className="cmd-footer">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> 选择
              </span>
              <span>
                <kbd>↵</kbd> 执行
              </span>
              <span>
                <kbd>Esc</kbd> 关闭
              </span>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="cmd-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
