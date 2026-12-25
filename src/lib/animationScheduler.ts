/**
 * 全局统一动画调度器
 * - 所有 Canvas / rAF 动画共享同一个 requestAnimationFrame 循环
 * - 支持按任务限制帧率（背景类动画降到 30fps，减少一半绘制成本）
 * - 页面不可见时自动暂停全部任务，可见时恢复
 * - 单个任务抛错不影响其他任务
 * - 任务全部注销后自动停止 rAF，不空转
 */

export interface AnimationTaskOptions {
  /** 帧率上限，0 或 60 表示每帧都跑，30 表示最多 30fps */
  fps?: number;
  /** 是否立即执行（默认 true） */
  immediate?: boolean;
}

interface Task {
  fn: (time: number) => void;
  fps: number;
  lastRun: number;
  interval: number;
}

const tasks = new Set<Task>();
let rafId = 0;
let running = false;
let paused = false;

function loop(time: number) {
  if (paused) {
    running = false;
    return;
  }

  for (const task of tasks) {
    // fps 限流：距上次执行不足间隔则跳过本帧
    if (task.interval > 0 && task.lastRun !== 0) {
      const elapsed = time - task.lastRun;
      // 留 2ms 容差，避免 60fps 下 33.33ms 的严格判断频繁抖动
      if (elapsed < task.interval - 2) continue;
    }
    task.lastRun = time;

    try {
      task.fn(time);
    } catch (error) {
      console.error("[animationScheduler] task error:", error);
    }
  }

  if (tasks.size > 0 && !paused) {
    rafId = requestAnimationFrame(loop);
  } else {
    running = false;
  }
}

function start() {
  if (running || paused || tasks.size === 0) return;
  running = true;
  rafId = requestAnimationFrame(loop);
}

/**
 * 注册一个动画任务
 * @returns 注销函数
 */
export function scheduleAnimation(
  fn: (time: number) => void,
  options: AnimationTaskOptions = {},
): () => void {
  const { fps = 0, immediate = true } = options;
  const normalizedFps = fps > 0 && fps < 60 ? fps : 0;

  const task: Task = {
    fn,
    fps: normalizedFps,
    // immediate 任务首帧立即执行（lastRun 为 0 时不限流）
    lastRun: immediate ? 0 : performance.now(),
    interval: normalizedFps > 0 ? 1000 / normalizedFps : 0,
  };

  tasks.add(task);
  start();

  return () => {
    tasks.delete(task);
    if (tasks.size === 0) {
      cancelAnimationFrame(rafId);
      running = false;
    }
  };
}

/** 暂停全部任务（用于整屏转场等场景） */
export function pauseAllAnimations(): void {
  paused = true;
  cancelAnimationFrame(rafId);
  running = false;
}

/** 恢复全部任务 */
export function resumeAllAnimations(): void {
  if (!paused) return;
  paused = false;
  start();
}

/** 当前注册的任务数量（调试用） */
export function getAnimationTaskCount(): number {
  return tasks.size;
}

// 页面不可见时自动暂停，可见时恢复
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      running = false;
    } else if (!paused) {
      // 恢复后重置 lastRun，避免恢复瞬间的时间差导致爆发执行
      for (const task of tasks) {
        task.lastRun = 0;
      }
      start();
    }
  });
}
