"use client";

import { useEffect, useMemo, useRef, type ElementType, type HTMLAttributes } from "react";
import { gsap } from "gsap";
import "./TextType.css";

type TextTypeProps = {
  text: string | string[];
  as?: ElementType;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  initialDelay?: number;
  loop?: boolean;
  showCursor?: boolean;
  cursorStyle?: "character" | "bar" | "block";
  cursorCharacter?: string;
  cursorColor?: string;
  typeEffect?: "none" | "fade" | "blur";
  className?: string;
} & Omit<HTMLAttributes<HTMLElement>, "as">;

/** React Bits-style typewriter heading with an accessible, complete screen-reader label. */
export default function TextType({
  text,
  as: Component = "span",
  typingSpeed = 48,
  deletingSpeed = 24,
  pauseDuration = 1800,
  initialDelay = 120,
  loop = true,
  showCursor = true,
  cursorStyle = "bar",
  cursorCharacter = "|",
  cursorColor = "currentColor",
  typeEffect = "fade",
  className = "",
  ...props
}: TextTypeProps) {
  const values = useMemo(() => (Array.isArray(text) ? text : [text]), [text]);
  const outputRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const output = outputRef.current;
    const cursor = cursorRef.current;
    if (!output) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      output.textContent = values[0] ?? "";
      if (cursor) cursor.hidden = true;
      return;
    }

    let sentence = 0;
    let position = 0;
    let deleting = false;
    let timer = 0;
    let disposed = false;
    const current = () => values[sentence] ?? "";
    const Segmenter = (
      Intl as unknown as {
        Segmenter?: new (
          locale?: string,
          options?: { granularity: "grapheme" },
        ) => { segment: (input: string) => Iterable<{ segment: string }> };
      }
    ).Segmenter;
    const graphemes = (value: string) =>
      Segmenter
        ? Array.from(
            new Segmenter(undefined, { granularity: "grapheme" }).segment(value),
            (part) => part.segment,
          )
        : Array.from(value);

    const tick = () => {
      if (disposed) return;
      const value = current();
      const chars = graphemes(value);
      if (!deleting) {
        position = Math.min(chars.length, position + 1);
        const last = document.createElement("span");
        last.textContent = chars[position - 1] ?? "";
        output.replaceChildren(
          document.createTextNode(chars.slice(0, position - 1).join("")),
          last,
        );
        if (typeEffect !== "none") {
          gsap.fromTo(
            last,
            { opacity: 0, filter: typeEffect === "blur" ? "blur(5px)" : "none" },
            { opacity: 1, filter: "blur(0px)", duration: 0.22, ease: "power2.out" },
          );
        }
        if (position >= chars.length) {
          if (!loop && sentence === values.length - 1) return;
          timer = window.setTimeout(() => {
            deleting = true;
            tick();
          }, pauseDuration);
          return;
        }
        timer = window.setTimeout(tick, typingSpeed);
      } else {
        position = Math.max(0, position - 1);
        output.textContent = graphemes(value).slice(0, position).join("");
        if (position === 0) {
          deleting = false;
          sentence = (sentence + 1) % values.length;
          timer = window.setTimeout(tick, 180);
          return;
        }
        timer = window.setTimeout(tick, deletingSpeed);
      }
      if (cursor) gsap.to(cursor, { opacity: 1, duration: 0.12, overwrite: true });
    };

    timer = window.setTimeout(tick, initialDelay);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      gsap.killTweensOf([output, cursor]);
    };
  }, [values, typingSpeed, deletingSpeed, pauseDuration, initialDelay, loop, typeEffect]);

  return (
    <Component className={`text-type ${className}`} {...props}>
      <span className="text-type__sr">{values.join(" ")}</span>
      <span className="text-type__content" aria-hidden="true" ref={outputRef} />
      {showCursor && (
        <span
          ref={cursorRef}
          className={`text-type__cursor text-type__cursor--${cursorStyle}`}
          style={{ color: cursorColor }}
          aria-hidden="true"
        >
          {cursorStyle === "character" ? cursorCharacter : <span className="text-type__shape" />}
        </span>
      )}
    </Component>
  );
}
