import { useCallback, useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  RefObject,
} from "react";

const FLOAT_BTN_SIZE = 56;
const FLOAT_EDGE_GAP = 12;
const CHAT_PANEL_GAP = 12;

const CHAT_API_ENDPOINT =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:10000/ai/chat"
    : "https://ownwebbackend.onrender.com/ai/chat";

export interface ChatMessage {
  role: "assistant" | "user";
  text: string;
}

interface Position {
  x: number;
  y: number;
}

interface DragState {
  pointerId: number | null;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    role: "assistant",
    text: "你好，我是站点 AI 助手。你可以先告诉我你想了解的内容。",
  },
];

export default function useChatWidget() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDraggingFloatBtn, setIsDraggingFloatBtn] = useState(false);
  const [chatWidgetPos, setChatWidgetPos] = useState<Position>(() => {
    const margin = 24;
    if (typeof window === "undefined") return { x: 0, y: 0 };
    return {
      x: window.innerWidth - FLOAT_BTN_SIZE - margin,
      y: window.innerHeight - FLOAT_BTN_SIZE - margin,
    };
  });
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatMessages, setChatMessages] =
    useState<ChatMessage[]>(INITIAL_MESSAGES);

  const chatBodyRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<DragState>({
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const clampWidgetPosition = useCallback((x: number, y: number): Position => {
    const maxX = Math.max(
      FLOAT_EDGE_GAP,
      window.innerWidth - FLOAT_BTN_SIZE - FLOAT_EDGE_GAP,
    );
    const maxY = Math.max(
      FLOAT_EDGE_GAP,
      window.innerHeight - FLOAT_BTN_SIZE - FLOAT_EDGE_GAP,
    );
    return {
      x: Math.min(Math.max(x, FLOAT_EDGE_GAP), maxX),
      y: Math.min(Math.max(y, FLOAT_EDGE_GAP), maxY),
    };
  }, []);

  const getChatPanelMetrics = useCallback(() => {
    const width = Math.min(380, window.innerWidth - 24);
    const height = Math.min(560, window.innerHeight - 110);
    return { width, height };
  }, []);

  // 自动滚动到底部
  useEffect(() => {
    if (!chatBodyRef.current) return;
    chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
  }, [chatMessages, isSending, isChatOpen]);

  // 窗口 resize 时修正位置
  useEffect(() => {
    const handleResize = () => {
      setChatWidgetPos((prev) => clampWidgetPosition(prev.x, prev.y));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clampWidgetPosition]);

  // Escape 关闭
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsChatOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // 拖拽逻辑
  const handleFloatButtonPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const startPos = { x: event.clientX, y: event.clientY };
      dragStateRef.current = {
        pointerId: event.pointerId,
        startX: startPos.x,
        startY: startPos.y,
        originX: chatWidgetPos.x,
        originY: chatWidgetPos.y,
        moved: false,
      };
      setIsDraggingFloatBtn(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    [chatWidgetPos],
  );

  const handleFloatButtonPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = dragStateRef.current;
      if (!isDraggingFloatBtn || drag.pointerId !== event.pointerId) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        drag.moved = true;
      }

      setChatWidgetPos(
        clampWidgetPosition(drag.originX + dx, drag.originY + dy),
      );
    },
    [isDraggingFloatBtn, clampWidgetPosition],
  );

  const handleFloatButtonPointerEnd = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = dragStateRef.current;
      if (drag.pointerId !== event.pointerId) return;

      event.currentTarget.releasePointerCapture?.(event.pointerId);
      const shouldToggleChat = !drag.moved;
      dragStateRef.current.pointerId = null;
      setIsDraggingFloatBtn(false);

      if (shouldToggleChat) {
        setIsChatOpen((prev) => !prev);
      }
    },
    [],
  );

  // 发送消息
  const handleSendMessage = useCallback(async () => {
    const content = chatInput.trim();
    if (!content || isSending) return;

    const historyForRequest: ChatMessage[] = [
      ...chatMessages,
      { role: "user", text: content },
    ];
    setChatMessages(historyForRequest);
    setChatInput("");
    setIsSending(true);

    try {
      const url = `${CHAT_API_ENDPOINT}?prompt=${encodeURIComponent(content)}`;
      const response = await fetch(url, { method: "POST" });

      if (!response.ok) {
        throw new Error(`request failed: ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await response.json();
        const reply =
          data?.data?.reply ||
          data?.reply ||
          data?.message ||
          "收到消息了，但后端暂未返回有效回复。";
        setChatMessages((prev) => [
          ...prev,
          { role: "assistant", text: reply },
        ]);
      } else if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let reply = "";

        setChatMessages((prev) => [...prev, { role: "assistant", text: "" }]);

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          reply += decoder.decode(value, { stream: true });

          setChatMessages((prev) => {
            const next = [...prev];
            const lastIndex = next.length - 1;
            if (lastIndex >= 0 && next[lastIndex].role === "assistant") {
              next[lastIndex] = { ...next[lastIndex], text: reply };
            }
            return next;
          });
        }

        reply += decoder.decode();
        reply = reply.trim();
        if (!reply) {
          setChatMessages((prev) => {
            const next = [...prev];
            const lastIndex = next.length - 1;
            if (lastIndex >= 0 && next[lastIndex].role === "assistant") {
              next[lastIndex] = {
                ...next[lastIndex],
                text: "收到消息了，但后端暂未返回有效回复。",
              };
            }
            return next;
          });
        }
      } else {
        const reply =
          (await response.text()).trim() ||
          "收到消息了，但后端暂未返回有效回复。";
        setChatMessages((prev) => [
          ...prev,
          { role: "assistant", text: reply },
        ]);
      }
    } catch (error) {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", text: "聊天服务暂时不可用，请稍后再试。" },
      ]);
      console.error("chat request error:", error);
    } finally {
      setIsSending(false);
    }
  }, [chatInput, isSending, chatMessages]);

  // 计算面板位置
  const chatPanelStyle: CSSProperties = (() => {
    if (typeof window === "undefined") return {};
    const { width, height } = getChatPanelMetrics();
    const maxLeft = Math.max(
      FLOAT_EDGE_GAP,
      window.innerWidth - width - FLOAT_EDGE_GAP,
    );
    const left = Math.min(
      Math.max(chatWidgetPos.x + FLOAT_BTN_SIZE - width, FLOAT_EDGE_GAP),
      maxLeft,
    );

    const preferTop = chatWidgetPos.y - height - CHAT_PANEL_GAP;
    const canPlaceAbove = preferTop >= FLOAT_EDGE_GAP;
    const fallbackTop = chatWidgetPos.y + FLOAT_BTN_SIZE + CHAT_PANEL_GAP;
    const maxTop = Math.max(
      FLOAT_EDGE_GAP,
      window.innerHeight - height - FLOAT_EDGE_GAP,
    );
    const top = canPlaceAbove
      ? preferTop
      : Math.min(Math.max(fallbackTop, FLOAT_EDGE_GAP), maxTop);

    return { left: `${left}px`, top: `${top}px` };
  })();

  const chatWidgetStyle: CSSProperties = {
    left: `${chatWidgetPos.x}px`,
    top: `${chatWidgetPos.y}px`,
    right: "auto",
    bottom: "auto",
  };

  return {
    isChatOpen,
    setIsChatOpen,
    isDraggingFloatBtn,
    chatWidgetPos,
    chatInput,
    setChatInput,
    isSending,
    chatMessages,
    chatBodyRef: chatBodyRef as RefObject<HTMLDivElement | null>,
    chatWidgetStyle,
    chatPanelStyle,
    handleFloatButtonPointerDown,
    handleFloatButtonPointerMove,
    handleFloatButtonPointerEnd,
    handleSendMessage,
  };
}
