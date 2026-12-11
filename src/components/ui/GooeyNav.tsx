import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./GooeyNav.css";

export type GooeyNavItem = { label: string; href?: string; icon?: ReactNode };
type GooeyNavProps = {
  items: GooeyNavItem[];
  initialActiveIndex?: number;
  activeIndex?: number;
  onChange?: (index: number, item: GooeyNavItem) => void;
  theme?: "dark" | "light";
  color?: string;
  activeTextColor?: string;
  colors?: string[];
  size?: "sm" | "md" | "lg";
  frame?: boolean;
  animationTime?: number;
  particleCount?: number;
  timeVariance?: number;
  spread?: number;
  gooeyness?: number;
  wobble?: number;
  hoverEffect?: boolean;
  className?: string;
  style?: CSSProperties;
};

export default function GooeyNav({
  items,
  initialActiveIndex = 0,
  activeIndex,
  onChange,
  theme = "dark",
  color,
  activeTextColor,
  colors = [],
  size = "md",
  frame = true,
  animationTime = 600,
  particleCount = 15,
  timeVariance = 300,
  spread = 56,
  gooeyness = 0.5,
  wobble = 0.5,
  hoverEffect = true,
  className = "",
  style,
}: GooeyNavProps) {
  const [innerIndex, setInnerIndex] = useState(initialActiveIndex);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string; delay: number }[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = Math.min(Math.max(0, activeIndex ?? innerIndex), Math.max(0, items.length - 1));
  const pillColor = color ?? (theme === "dark" ? "#f4f4f5" : "#27272a");
  const ink = activeTextColor ?? (theme === "dark" ? "#18161d" : "#ffffff");
  const particlePalette = colors.length ? colors : [pillColor];

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    setParticles([]);
  }, [current]);

  const select = (index: number) => {
    if (index === current) return;
    if (activeIndex === undefined) setInnerIndex(index);
    const count = Math.max(0, Math.min(32, Math.round(particleCount)));
    setParticles(Array.from({ length: count }, (_, id) => {
      const angle = (Math.PI * 2 * id) / Math.max(count, 1) + Math.random() * 0.35;
      const distance = Math.max(0, spread) * (0.55 + Math.random() * 0.65);
      return {
        id,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        color: particlePalette[id % particlePalette.length]!,
        delay: Math.random() * Math.max(0, timeVariance),
      };
    }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setParticles([]), Math.max(200, animationTime + timeVariance + 150));
    onChange?.(index, items[index]!);
  };

  const vars = useMemo(() => ({
    "--gn-pill": pillColor,
    "--gn-active-ink": ink,
    "--gn-duration": `${Math.max(0, animationTime)}ms`,
    "--gn-goo": String(Math.max(0, Math.min(1, gooeyness))),
    "--gn-wobble": String(Math.max(0, Math.min(1, wobble))),
  }) as CSSProperties, [pillColor, ink, animationTime, gooeyness, wobble]);

  return (
    <nav
      aria-label="Main navigation"
      className={`gooey-nav gooey-nav--${size} ${frame ? "gooey-nav--framed" : ""} ${theme === "light" ? "gooey-nav--light" : "gooey-nav--dark"} ${className}`.trim()}
      style={{ ...vars, ...style }}
    >
      <ul className="gooey-nav__list">
        {items.map((item, index) => (
          <li key={item.href ?? item.label} className="gooey-nav__item">
            <button
              type="button"
              className="gooey-nav__link"
              data-active={index === current || undefined}
              aria-current={index === current ? "page" : undefined}
              onClick={() => select(index)}
            >
              {item.icon && <span className="gooey-nav__icon">{item.icon}</span>}
              <span>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <span className="gooey-nav__particles" aria-hidden="true">
        {particles.map((particle) => (
          <i
            key={particle.id}
            style={{
              "--particle-x": `${particle.x}px`,
              "--particle-y": `${particle.y}px`,
              "--particle-color": particle.color,
              "--particle-delay": `${particle.delay}ms`,
            } as CSSProperties}
          />
        ))}
      </span>
      <span className="sr-only" aria-live="polite">{items[current]?.label} selected</span>
    </nav>
  );
}
