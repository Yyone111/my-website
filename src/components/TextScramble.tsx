import { useCallback, useEffect, useRef, useState } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 文字故障效果
 * - hover 时文字随机替换为乱码字符，逐帧收敛到目标文字
 * - 赛博朋克风格，适合标题、导航文字
 * - 通过 ref 直接操作 textContent，避免每次 tick 触发 React re-render
 * - 尊重 prefers-reduced-motion
 */

const CHARS = "!<>-_\\/[]{}—=+*^?#_abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

interface TextScrambleProps {
  text: string;
  className?: string;
  speed?: number;
  staggerDelay?: number;
}

export default function TextScramble({
  text,
  className = "",
  speed = 30,
  staggerDelay = 2,
}: TextScrambleProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const reduced = usePrefersReducedMotion();
  const rafRef = useRef<ReturnType<typeof setTimeout> | number>(0);

  const scramble = useCallback(() => {
    let iteration = 0;
    const length = text.length;

    const tick = () => {
      const el = spanRef.current;
      if (el) {
        el.textContent = text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iteration / staggerDelay) return char;
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join("");
      }
      iteration++;
      if (iteration < length * staggerDelay + 6) {
        rafRef.current = setTimeout(tick, speed);
      } else if (el) {
        el.textContent = text;
      }
    };

    tick();
  }, [text, speed, staggerDelay]);

  useEffect(() => {
    if (isHovering && !reduced) {
      scramble();
    } else if (spanRef.current) {
      spanRef.current.textContent = text;
    }
    return () => clearTimeout(rafRef.current);
  }, [isHovering, text, reduced, scramble]);

  return (
    <span
      ref={spanRef}
      className={`text-scramble ${className}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      aria-label={text}
    >
      {text}
    </span>
  );
}
