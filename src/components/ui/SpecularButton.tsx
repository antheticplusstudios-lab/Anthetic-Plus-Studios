"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import "./SpecularButton.css";

export default function SpecularButton({
  children = "Get Started",
  size = "lg",
  radius = 18,
  tint = "#ffffff",
  tintOpacity = 0.04,
  blur = 0,
  textColor = "#f5f5f5",
  lineColor = "#ffffff",
  baseColor = "#525252",
  intensity = 1,
  idleIntensity = 0.35,
  shineSize = 10,
  shineFade = 34,
  thickness = 1.2,
  glow = 1,
  speed = 0.35,
  followMouse = true,
  proximity = 250,
  autoAnimate = false,
  disabled = false,
  onClick,
  className = "",
  type = "button",
  style,
  ...rest
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  const updateLight = (event: PointerEvent<HTMLButtonElement>) => {
    const button = buttonRef.current;
    if (!button || disabled || !followMouse) return;
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const distance = Math.hypot(
      Math.max(0, -x, x - rect.width),
      Math.max(0, -y, y - rect.height)
    );
    const strength = Math.max(0, Math.min(1, 1 - distance / Math.max(1, proximity)));
    const angle = (Math.atan2(y - rect.height / 2, x - rect.width / 2) * 180) / Math.PI + 90;
    button.style.setProperty("--sb-angle", angle + "deg");
    button.style.setProperty("--sb-strength", String(idleIntensity + (1 - idleIntensity) * strength));
  };

  const resetLight = () => {
    const button = buttonRef.current;
    if (!button) return;
    button.style.setProperty("--sb-strength", String(idleIntensity));
    button.style.setProperty("--sb-angle", "0deg");
  };

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={updateLight}
      onPointerLeave={resetLight}
      className={"specular-button specular-button--" + size + (className ? " " + className : "")}
      style={{
        "--sb-radius": radius + "px",
        "--sb-tint": tint,
        "--sb-tint-opacity": tintOpacity,
        "--sb-blur": blur + "px",
        "--sb-text-color": textColor,
        "--sb-line-color": lineColor,
        "--sb-base-color": baseColor,
        "--sb-intensity": intensity,
        "--sb-strength": idleIntensity,
        "--sb-shine-size": shineSize + "deg",
        "--sb-shine-fade": shineFade + "deg",
        "--sb-thickness": thickness + "px",
        "--sb-glow": glow,
        "--sb-speed": speed + "s",
        "--sb-auto": autoAnimate ? "running" : "paused",
        ...style
      } as CSSProperties}
      {...rest}
    >
      <span className="specular-button__rim" aria-hidden="true" />
      <span className="specular-button__label">{children}</span>
    </button>
  );
}
