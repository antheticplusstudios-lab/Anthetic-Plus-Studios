import type { CSSProperties, ReactElement } from "react";

export interface LineSpiralProps {
  colors?: string[];
  colorSpread?: number;
  colorSpeed?: number;
  lines?: number;
  layers?: number;
  twist?: number;
  direction?: "clockwise" | "counterclockwise";
  speed?: number;
  spin?: number;
  thickness?: number;
  warp?: number;
  streaks?: number;
  depth?: number;
  blur?: number;
  glow?: number;
  brightness?: number;
  grain?: number;
  fade?: number;
  variation?: number;
  opacity?: number;
  intro?: boolean;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  clickBurst?: boolean;
  lightMode?: boolean;
  paused?: boolean;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
}

declare function LineSpiral(props: LineSpiralProps): ReactElement;

export default LineSpiral;
