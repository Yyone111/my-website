import { memo } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import useChatWidget from "../hooks/useChatWidget";

export default memo(function ChatWidget() {
  const {
    isChatOpen,
    setIsChatOpen,
    isDraggingFloatBtn,
    chatInput,
    setChatInput,
    isSending,
    chatMessages,
    chatBodyRef,
    chatWidgetStyle,
    chatPanelStyle,
    handleFloatButtonPointerDown,
    handleFloatButtonPointerMove,
    handleFloatButtonPointerEnd,
    handleSendMessage,
  } = useChatWidget();

  return (
    <div
      className={`chat-widget ${isDraggingFloatBtn ? "is-dragging" : ""}`}
      style={chatWidgetStyle}
    >
      {isChatOpen && (
        <section
          className="chat-panel"
          style={chatPanelStyle}
          aria-label="AI 聊天窗口"
        >
          <header className="chat-panel-header">
            <div>
              <strong>小Yang助手</strong>
              <p>在线</p>
            </div>
            <button
              type="button"
              className="chat-panel-close"
              onClick={() => setIsChatOpen(false)}
              aria-label="关闭聊天窗口"
            >
              ×
            </button>
          </header>

          <div className="chat-panel-body" ref={chatBodyRef}>
            {chatMessages.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`chat-message ${item.role === "user" ? "is-user" : "is-assistant"}`}
              >
                {item.text}
              </div>
            ))}
            {isSending && (
              <div className="chat-message is-assistant">AI 正在输入...</div>
            )}
          </div>

          <footer className="chat-panel-footer">
            <input
              type="text"
              value={chatInput}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setChatInput(event.target.value)
              }
              onKeyDown={(event: KeyboardEvent<HTMLInputElement>) =>
                event.key === "Enter" && handleSendMessage()
              }
              placeholder="输入消息..."
              aria-label="输入消息"
            />
            <button
              type="button"
              onClick={handleSendMessage}
              disabled={isSending}
            >
              发送
            </button>
          </footer>
        </section>
      )}

      <button
        type="button"
        className={`chat-float-btn ${isDraggingFloatBtn ? "is-dragging" : ""}`}
        onPointerDown={handleFloatButtonPointerDown}
        onPointerMove={handleFloatButtonPointerMove}
        onPointerUp={handleFloatButtonPointerEnd}
        onPointerCancel={handleFloatButtonPointerEnd}
        onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsChatOpen((prev) => !prev);
          }
        }}
        aria-label={isChatOpen ? "关闭 AI 聊天" : "打开 AI 聊天"}
      >
        小Y
      </button>
    </div>
  );
});
