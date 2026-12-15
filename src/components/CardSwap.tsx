"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import "./CardSwap.css";

export type CardSwapItem = {
  title: string;
  description?: string;
  icon?: ReactNode;
  image?: string;
  alt?: string;
  href?: string;
  features?: string[];
};

export function Card({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <article className={`card-swap-card ${className}`} style={style}>
      {children}
    </article>
  );
}

export default function CardSwap({
  items,
  delay = 4200,
  autoplay = true,
  pauseOnHover = true,
  theme = "dark",
}: {
  items: CardSwapItem[];
  delay?: number;
  autoplay?: boolean;
  pauseOnHover?: boolean;
  theme?: "dark" | "light";
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!autoplay || paused || items.length < 2) return;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % items.length), delay);
    return () => window.clearInterval(timer);
  }, [active, autoplay, delay, items.length, paused]);
  const move = (direction: number) =>
    setActive((value) => (value + direction + items.length) % items.length);

  return (
    <section
      className={`card-swap card-swap--${theme}`}
      aria-label="Automation product cards"
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="card-swap-stage">
        {items.map((item, index) => {
          const offset = (index - active + items.length) % items.length;
          const visible = offset < 3;
          return (
            <Card
              key={item.title}
              className="card-swap-slot"
              style={{ zIndex: items.length - offset }}
            >
              <div
                className="card-swap-card-inner"
                style={{
                  transform: `translate3d(${offset * 14}px,${offset * 13}px,${-offset * 42}px) rotate(${offset * 1.3}deg) scale(${1 - offset * 0.045})`,
                  opacity: visible ? 1 - offset * 0.18 : 0,
                  zIndex: items.length - offset,
                  pointerEvents: offset === 0 ? "auto" : "none",
                }}
              >
                <div className="card-swap-card-top">
                  <span className="card-swap-icon">{item.icon}</span>
                  <span className="card-swap-index">
                    {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  </span>
                </div>
                {item.image && (
                  <img className="card-swap-image" src={item.image} alt={item.alt ?? item.title} />
                )}
                <div className="card-swap-copy">
                  <p className="card-swap-kicker">AUTUMIC AUTOMATION</p>
                  <h3>{item.title}</h3>
                  {item.description && <p className="card-swap-description">{item.description}</p>}
                  {item.features?.length ? (
                    <ul>
                      {item.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                {item.href && (
                  <a className="card-swap-link" href={item.href}>
                    Explore solution <ArrowRight size={17} />
                  </a>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      <div className="card-swap-controls">
        <span className="card-swap-count">
          {String(active + 1).padStart(2, "0")} <i /> {String(items.length).padStart(2, "0")}
        </span>
        <div className="card-swap-arrows">
          <button type="button" aria-label="Previous product" onClick={() => move(-1)}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" aria-label="Next product" onClick={() => move(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
