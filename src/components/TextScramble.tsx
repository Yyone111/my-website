import { useCallback, useEffect, useRef, useState } from "react";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";

/**
 * 文字故障效果
 * - hover 时文字随机替换为乱码字符，逐帧收敛到目标文字
 * - 赛博朋克风格，适合标题、导航文字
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
  const [display, setDisplay] = useState(text);
  const [isHovering, setIsHovering] = useState(false);
  const reduced = usePrefersReducedMotion();
  const rafRef = useRef<ReturnType<typeof setTimeout> | number>(0);
  const frameRef = useRef(0);

  const scramble = useCallback(() => {
    let iteration = 0;
    const length = text.length;

    const tick = () => {
      setDisplay(
        text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iteration / staggerDelay) return char;
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join(""),
      );
      iteration++;
      if (iteration < length * staggerDelay + 6) {
        rafRef.current = setTimeout(tick, speed);
      } else {
        setDisplay(text);
      }
    };

    tick();
  }, [text, speed, staggerDelay]);

  useEffect(() => {
    if (isHovering && !reduced) {
      scramble();
    } else {
      setDisplay(text);
    }
    return () => clearTimeout(rafRef.current);
  }, [isHovering, text, reduced, scramble]);

  return (
    <span
      className={`text-scramble ${className}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      aria-label={text}
    >
      {display}
    </span>
  );
}
