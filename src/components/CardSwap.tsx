"use client";

import {
  Children,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  BeachIcon,
  BridgeIcon,
  CloudIcon,
  SunsetIcon,
} from "@hugeicons/core-free-icons";
import "./CardSwap.css";

export type CardSwapItem = {
  title?: string;
  image?: string;
  icon?: ReactNode;
  alt?: string;
  description?: string;
  href?: string;
  features?: string[];
};

export type CardSwapHandle = { next: () => void; prev: () => void };

const DEFAULT_ITEMS: CardSwapItem[] = [
  {
    title: "Golden hour",
    image:
      "https://images.unsplash.com/photo-1514519334989-3d5c8b1a9f91?w=900&q=80&auto=format&fit=crop",
    icon: <HugeiconsIcon icon={SunsetIcon} size={14} />,
  },
  {
    title: "Black beach",
    image:
      "https://images.unsplash.com/photo-1511300636408-a63a89df3482?w=900&q=80&auto=format&fit=crop",
    icon: <HugeiconsIcon icon={BeachIcon} size={14} />,
  },
  {
    title: "Steel arches",
    image:
      "https://images.unsplash.com/photo-1520930528075-4ea5ead759f5?w=900&q=80&auto=format&fit=crop",
    icon: <HugeiconsIcon icon={BridgeIcon} size={14} />,
  },
  {
    title: "Pink drift",
    image:
      "https://images.unsplash.com/photo-1778849097774-0ab2a873a858?w=900&q=80&auto=format&fit=crop",
    icon: <HugeiconsIcon icon={CloudIcon} size={14} />,
  },
];

export const Card = forwardRef<
  HTMLDivElement,
  { children: ReactNode; className?: string; customClass?: string }
>(({ children, className = "", customClass = "" }, ref) => (
  <div
    ref={ref}
    className={["card-swap-card", customClass, className]
      .filter(Boolean)
      .join(" ")}
  >
    {children}
    <span className="card-swap-card-rim" aria-hidden="true" />
  </div>
));
Card.displayName = "Card";

function ItemCard({ item }: { item: CardSwapItem }) {
  return (
    <Card>
      <div className="card-swap-item">
        {(item.icon || item.title) && (
          <div className="card-swap-head">
            {item.icon && <span className="card-swap-icon">{item.icon}</span>}
            {item.title && (
              <span className="card-swap-title">{item.title}</span>
            )}
          </div>
        )}
        {item.image && (
          <div className="card-swap-media">
            <img
              src={item.image}
              alt={item.alt ?? item.title ?? ""}
              draggable={false}
            />
          </div>
        )}
        {(item.description || item.features?.length || item.href) && (
          <div className="card-swap-content">
            {item.description && <p>{item.description}</p>}
            {item.features?.length ? (
              <ul>
                {item.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            ) : null}
            {item.href && (
              <a href={item.href}>
                Explore solution <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

type Props = {
  items?: CardSwapItem[];
  children?: ReactNode;
  width?: number;
  height?: number;
  cardDistance?: number;
  verticalDistance?: number;
  depth?: number;
  skewAmount?: number;
  visibleCards?: number;
  delay?: number;
  autoplay?: boolean;
  pauseOnHover?: boolean;
  draggable?: boolean;
  speed?: number;
  bounce?: number;
  parallax?: number;
  hoverSpread?: number;
  dim?: number;
  cardRadius?: number;
  intro?: boolean;
  theme?: "dark" | "light";
  onCardClick?: (index: number) => void;
  onChange?: (index: number) => void;
  className?: string;
};

const CardSwap = forwardRef<CardSwapHandle, Props>(function CardSwap(
  {
    items,
    children,
    width = 460,
    height = 340,
    cardDistance = 60,
    verticalDistance = 70,
    depth = 90,
    skewAmount = 6,
    visibleCards = 4,
    delay = 4000,
    autoplay = true,
    pauseOnHover = true,
    draggable = true,
    speed = 1,
    bounce = 0.35,
    parallax = 0.5,
    hoverSpread = 0.12,
    dim = 0.5,
    cardRadius = 18,
    intro = true,
    theme = "dark",
    onCardClick,
    onChange,
    className = "",
  },
  ref,
) {
  const customCards = useMemo(
    () => Children.toArray(children).filter(isValidElement),
    [children],
  );
  const cards = useMemo(
    () =>
      customCards.length
        ? customCards
        : (items?.length ? items : DEFAULT_ITEMS).map((item, i) => (
            <ItemCard key={`${item.title ?? "card"}-${i}`} item={item} />
          )),
    [customCards, items],
  );
  const count = cards.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState<{
    pointer: number;
    x: number;
    y: number;
    dx: number;
    dy: number;
  } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const move = useCallback(
    (direction: number) => {
      if (count < 2) return;
      setActive((current) => {
        const next = (current + direction + count) % count;
        onChange?.(next);
        return next;
      });
    },
    [count, onChange],
  );

  useImperativeHandle(
    ref,
    () => ({ next: () => move(1), prev: () => move(-1) }),
    [move],
  );

  useEffect(() => {
    if (!autoplay || paused || drag || count < 2) return;
    const timer = window.setTimeout(() => move(1), Math.max(400, delay));
    return () => window.clearTimeout(timer);
  }, [active, autoplay, count, delay, drag, move, paused]);

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    index: number,
  ) => {
    if (!draggable || index !== active || event.button > 0) return;
    startRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      dy: 0,
    });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag || drag.pointer !== event.pointerId || !startRef.current) return;
    setDrag({
      ...drag,
      dx: event.clientX - startRef.current.x,
      dy: event.clientY - startRef.current.y,
    });
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag || drag.pointer !== event.pointerId) return;
    if (Math.hypot(drag.dx, drag.dy) > Math.min(width, height) * 0.22) {
      move(1);
    }
    setDrag(null);
    startRef.current = null;
  };

  const style = {
    "--swap-w": `${width}px`,
    "--swap-h": `${height}px`,
    "--swap-dx": `${cardDistance}px`,
    "--swap-dy": `${verticalDistance}px`,
    "--swap-depth": `${depth}px`,
    "--swap-skew": `${skewAmount}deg`,
    "--swap-radius": `${cardRadius}px`,
    "--swap-speed": `${Math.max(0.1, speed)}`,
    "--swap-bounce": `${bounce}`,
    "--swap-hover-spread": `${hoverSpread}`,
    "--swap-parallax": `${parallax}`,
    "--swap-dim": `${dim}`,
    "--swap-visible": visibleCards,
    "--swap-intro": intro ? 1 : 0,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`card-swap card-swap--${theme} ${className}`}
      style={style}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Automation product cards"
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          move(1);
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      <div
        className="card-swap-stage"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {cards.map((card, index) => {
          const offset = (index - active + count) % count;
          const visible = offset < Math.min(visibleCards, count);
          const isDragging = offset === 0 && drag;
          const transform = isDragging
            ? `translate3d(calc(-50% + ${drag.dx}px),calc(-50% + ${drag.dy}px),0) rotate(${drag.dx * 0.035}deg)`
            : `translate3d(calc(-50% + ${offset * cardDistance}px),calc(-50% + ${-offset * verticalDistance}px),${-offset * depth}px) rotate(${offset * skewAmount}deg) scale(${Math.max(0.72, 1 - offset * 0.075)})`;
          return (
            <div
              key={index}
              className="card-swap-slot"
              data-front={offset === 0 ? "" : undefined}
              style={{
                zIndex: count - offset,
                opacity: visible ? Math.max(0.08, 1 - offset * dim * 0.72) : 0,
                visibility: visible ? "visible" : "hidden",
                pointerEvents: visible ? "auto" : "none",
                transform,
                transition: isDragging
                  ? "none"
                  : `transform ${650 / Math.max(0.1, speed)}ms cubic-bezier(.2,.85,.25,1), opacity 500ms ease`,
              }}
              onPointerDown={(event) => handlePointerDown(event, index)}
              onClick={() => {
                onCardClick?.(index);
                if (offset > 0) move(offset);
              }}
              aria-label={`Card ${index + 1} of ${count}`}
            >
              {card}
              <span className="card-swap-shade" aria-hidden="true" />
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default CardSwap;
