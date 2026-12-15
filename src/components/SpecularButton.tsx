import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";
import "./SpecularButton.css";

type SpecularSize = "sm" | "md" | "lg";

export interface SpecularButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: SpecularSize;
  radius?: number;
  tint?: string;
  tintOpacity?: number;
  blur?: number;
  textColor?: string;
  lineColor?: string;
  baseColor?: string;
  intensity?: number;
  idleIntensity?: number;
  shineSize?: number;
  shineFade?: number;
  thickness?: number;
  glow?: number;
  followMouse?: boolean;
  proximity?: number;
  autoAnimate?: boolean;
  speed?: number;
  asChild?: boolean;
}

export const SpecularButton = React.forwardRef<HTMLButtonElement, SpecularButtonProps>(
  (
    {
      children = "Get Started",
      size = "lg",
      radius = 18,
      tint = "var(--card)",
      tintOpacity = 0.12,
      blur = 0,
      textColor = "var(--foreground)",
      lineColor = "var(--foreground)",
      baseColor = "var(--border)",
      intensity = 1,
      idleIntensity = 0.35,
      shineSize = 10,
      shineFade = 34,
      thickness = 1.2,
      glow = 1,
      followMouse = true,
      proximity = 250,
      autoAnimate = false,
      speed = 0.35,
      disabled,
      className,
      style,
      asChild = false,
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref,
  ) => {
    const localRef = React.useRef<HTMLElement | null>(null);
    const [angle, setAngle] = React.useState(35);
    const [active, setActive] = React.useState(false);
    const setRefs = (node: HTMLElement | null) => {
      localRef.current = node;
      if (typeof ref === "function") ref(node as HTMLButtonElement | null);
      else if (ref) ref.current = node as HTMLButtonElement | null;
    };

    React.useEffect(() => {
      if (!autoAnimate || disabled) return;
      const node = localRef.current;
      if (!node) return;
      let frame = 0;
      let previous = 0;
      const tick = (now: number) => {
        if (now - previous > 32) {
          setAngle((value) => (value + Math.max(0.05, speed) * 1.8) % 360);
          previous = now;
        }
        frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(frame);
    }, [autoAnimate, disabled, speed]);

    const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
      onPointerMove?.(event as React.PointerEvent<HTMLButtonElement>);
      if (!followMouse || disabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      setAngle(((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360);
      setActive(true);
    };

    const handlePointerLeave = (event: React.PointerEvent<HTMLElement>) => {
      onPointerLeave?.(event as React.PointerEvent<HTMLButtonElement>);
      setActive(false);
    };

    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={setRefs as React.Ref<HTMLButtonElement>}
        {...(!asChild ? { type: props.type ?? "button", disabled } : {})}
        {...props}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn("specular-button", `specular-button--${size}`, className)}
        style={
          {
            "--sb-radius": `${radius}px`,
            "--sb-tint": tint,
            "--sb-tint-opacity": tintOpacity,
            "--sb-blur": `${blur}px`,
            "--sb-text-color": textColor,
            "--sb-line-color": lineColor,
            "--sb-base-color": baseColor,
            "--sb-angle": `${angle}deg`,
            "--sb-intensity": intensity,
            "--sb-idle": idleIntensity,
            "--sb-shine-size": `${shineSize}deg`,
            "--sb-shine-fade": `${shineFade}deg`,
            "--sb-thickness": `${thickness}px`,
            "--sb-glow": glow,
            "--sb-proximity": `${proximity}px`,
            "--sb-active": active ? 1 : 0,
            "--sb-light-opacity": Math.min(1, intensity * (active ? 1 : idleIntensity)),
            "--sb-glow-size": `${Math.max(0, glow) * (active ? 10 : 3)}px`,
            ...style,
          } as React.CSSProperties
        }
      >
        <span className="specular-button__label">{children}</span>
      </Comp>
    );
  },
);
SpecularButton.displayName = "SpecularButton";

export default SpecularButton;
