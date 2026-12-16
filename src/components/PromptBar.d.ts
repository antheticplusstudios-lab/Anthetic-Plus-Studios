import type { ComponentType } from "react";
export interface PromptBarProps {
  placeholder?: string; busy?: boolean;
  onSend?: (text: string, context: { attachments: File[]; model: null; effort: null }) => void | Promise<void>;
  background?: string; color?: string; menuBackground?: string; sparkColor?: string;
  width?: number; radius?: number; maxRows?: number; morphDuration?: number;
  squash?: number; tilt?: number; pressScale?: number; className?: string;
}
declare const PromptBar: ComponentType<PromptBarProps>;
export default PromptBar;
