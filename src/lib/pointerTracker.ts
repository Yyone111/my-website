/**
 * 全局共享指针追踪器
 * - 全站只挂一个 window.pointermove 监听，所有消费方共享坐标
 * - 替代各组件各自 addEventListener("pointermove") 的做法
 * - 支持订阅回调；最后一个订阅者注销后自动移除监听
 * - 被动监听（passive），不阻塞滚动
 */

export interface PointerState {
  x: number;
  y: number;
  /** 是否在文档内（鼠标离开文档时为 false） */
  active: boolean;
}

type PointerSubscriber = (state: PointerState) => void;

const state: PointerState = { x: -9999, y: -9999, active: false };
const subscribers = new Set<PointerSubscriber>();
let listening = false;

function handlePointerMove(event: PointerEvent) {
  state.x = event.clientX;
  state.y = event.clientY;
  state.active = true;
  for (const subscriber of subscribers) {
    subscriber(state);
  }
}

function handlePointerLeave() {
  state.active = false;
  for (const subscriber of subscribers) {
    subscriber(state);
  }
}

function startListening() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", handlePointerLeave);
}

function stopListening() {
  if (!listening) return;
  listening = false;
  window.removeEventListener("pointermove", handlePointerMove);
  document.documentElement.removeEventListener(
    "pointerleave",
    handlePointerLeave,
  );
}

/**
 * 订阅指针位置变化
 * @returns 取消订阅函数
 */
export function subscribePointer(subscriber: PointerSubscriber): () => void {
  subscribers.add(subscriber);
  startListening();
  return () => {
    subscribers.delete(subscriber);
    if (subscribers.size === 0) {
      stopListening();
    }
  };
}

/** 获取当前指针状态（同步读取，不触发订阅） */
export function getPointerState(): Readonly<PointerState> {
  return state;
}
