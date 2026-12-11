import { useCallback } from "react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import "./MagicBento.css";

export type MagicBentoItem = {
  id?: string;
  label?: string;
  title?: string;
  description?: string;
  icon?: ReactNode;
  image?: string;
  visual?:
    | ReactNode
    | "analytics"
    | "dashboard"
    | "collaboration"
    | "automation"
    | "integration"
    | "security";
  content?: ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  colSpan?: number;
  rowSpan?: number;
};

export type MagicBentoProps = {
  items: MagicBentoItem[];
  columns?: number;
  rowHeight?: number;
  gap?: number;
  radius?: number;
  theme?: "dark" | "light";
  glowColor?: string;
  enableBorderGlow?: boolean;
  enableSpotlight?: boolean;
  spotlightRadius?: number;
  enableStars?: boolean;
  particleCount?: number;
  enableTilt?: boolean;
  enableMagnetism?: boolean;
  clickEffect?: boolean;
  textAutoHide?: boolean;
  intro?: boolean;
  disableAnimations?: boolean;
  onItemClick?: (item: MagicBentoItem, index: number) => void;
  className?: string;
  style?: CSSProperties;
};

type BentoStyle = CSSProperties & {
  "--mb-x"?: string;
  "--mb-y"?: string;
  "--mb-spot-size"?: string;
  "--mb-glow"?: string;
  "--mb-radius"?: string;
  "--mb-row-height"?: string;
  "--mb-delay"?: string;
  "--mb-rx"?: string;
  "--mb-ry"?: string;
  "--mb-tx"?: string;
  "--mb-ty"?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function MagicBento({
  items,
  columns = 4,
  rowHeight = 200,
  gap = 12,
  radius = 20,
  theme = "dark",
  glowColor = "#a78bfa",
  enableBorderGlow = true,
  enableSpotlight = true,
  spotlightRadius = 300,
  enableStars = false,
  particleCount = 24,
  enableTilt = false,
  enableMagnetism = false,
  clickEffect = true,
  textAutoHide = true,
  intro = true,
  disableAnimations = false,
  onItemClick,
  className = "",
  style,
}: MagicBentoProps) {
  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const card = event.currentTarget;
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mb-x", `${x}px`);
      card.style.setProperty("--mb-y", `${y}px`);
      if (enableTilt || enableMagnetism) {
        const px = x / Math.max(1, rect.width) - 0.5;
        const py = y / Math.max(1, rect.height) - 0.5;
        card.style.setProperty("--mb-rx", enableTilt ? `${-py * 8}deg` : "0deg");
        card.style.setProperty("--mb-ry", enableTilt ? `${px * 8}deg` : "0deg");
        card.style.setProperty("--mb-tx", enableMagnetism ? `${px * 5}px` : "0px");
        card.style.setProperty("--mb-ty", enableMagnetism ? `${py * 5}px` : "0px");
      }
    },
    [enableMagnetism, enableTilt],
  );

  const resetPointer = useCallback((event: PointerEvent<HTMLElement>) => {
    const card = event.currentTarget;
    card.style.setProperty("--mb-x", "-999px");
    card.style.setProperty("--mb-y", "-999px");
    card.style.setProperty("--mb-rx", "0deg");
    card.style.setProperty("--mb-ry", "0deg");
    card.style.setProperty("--mb-tx", "0px");
    card.style.setProperty("--mb-ty", "0px");
  }, []);

  const activate = useCallback(
    (item: MagicBentoItem, index: number) => {
      item.onClick?.();
      onItemClick?.(item, index);
    },
    [onItemClick],
  );

  return (
    <div
      className={`magic-bento ${className}`.trim()}
      data-theme={theme}
      data-intro={intro && !disableAnimations ? "" : undefined}
      data-autohide={textAutoHide ? "" : undefined}
      data-stars={enableStars ? "" : undefined}
      style={
        {
          "--mb-columns": Math.max(1, Math.round(columns)),
          "--mb-gap": `${Math.max(0, gap)}px`,
          "--mb-row-height": `${Math.max(140, rowHeight)}px`,
          "--mb-radius": `${Math.max(0, radius)}px`,
          "--mb-spot-size": `${Math.max(40, spotlightRadius)}px`,
          "--mb-glow": glowColor,
          "--mb-particle-count": clamp(Math.round(particleCount), 0, 120),
          ...style,
        } as BentoStyle
      }
    >
      {items.map((item, index) => {
        const clickable = Boolean(item.href || item.onClick || onItemClick);
        const cardStyle = { "--mb-delay": `${index * 75}ms` } as BentoStyle;
        const cardClass = "magic-bento__card";
        const content = (
          <>
            {item.image ? (
              <img className="magic-bento__image" src={item.image} alt="" loading="lazy" />
            ) : null}
            {item.image ? <span className="magic-bento__scrim" aria-hidden="true" /> : null}
            {enableSpotlight ? (
              <span className="magic-bento__spotlight" aria-hidden="true" />
            ) : null}
            {enableStars ? <span className="magic-bento__stars" aria-hidden="true" /> : null}
            <div className="magic-bento__content">
              {item.content ?? (
                <>
                  {(item.icon || item.label) && (
                    <div className="magic-bento__header">
                      {item.icon ? <span className="magic-bento__icon">{item.icon}</span> : null}
                      {item.label ? <span className="magic-bento__label">{item.label}</span> : null}
                    </div>
                  )}
                  {item.visual && typeof item.visual !== "string" ? (
                    <div className="magic-bento__visual" aria-hidden="true">
                      {item.visual}
                    </div>
                  ) : null}
                  {(item.title || item.description) && (
                    <div className="magic-bento__text">
                      {item.title ? <h3 className="magic-bento__title">{item.title}</h3> : null}
                      {item.description ? (
                        <p className="magic-bento__description">{item.description}</p>
                      ) : null}
                    </div>
                  )}
                </>
              )}
            </div>
            <span className="magic-bento__rim" aria-hidden="true" />
          </>
        );
        const shared = {
          className: cardClass,
          style: cardStyle,
          onPointerMove: handlePointerMove,
          onPointerLeave: resetPointer,
          "data-clickable": clickable ? "" : undefined,
          "data-border-glow": enableBorderGlow ? "" : undefined,
          "data-click-effect": clickEffect ? "" : undefined,
          "aria-label": clickable ? item.title : undefined,
          onClick: clickable ? () => activate(item, index) : undefined,
        };

        return (
          <div
            className="magic-bento__cell"
            key={item.id ?? item.title ?? index}
            style={{
              gridColumn: `span ${clamp(Math.round(item.colSpan ?? 1), 1, Math.max(1, columns))}`,
              gridRow: `span ${Math.max(1, Math.round(item.rowSpan ?? 1))}`,
            }}
          >
            {item.href ? (
              <a {...shared} href={item.href} target={item.target} rel={item.rel}>
                {content}
              </a>
            ) : clickable ? (
              <button {...shared} type="button">
                {content}
              </button>
            ) : (
              <div {...shared}>{content}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
