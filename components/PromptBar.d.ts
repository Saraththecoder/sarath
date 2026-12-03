import type { ComponentType, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export interface PromptSource {
  key: string;
  name: string;
  description?: string;
  icon?: ReactNode | LucideIcon | ComponentType<{ size?: number; strokeWidth?: number }>;
  attach?: boolean;
}

export interface PromptCommand {
  key: string;
  name: string;
  description?: string;
}

export interface PromptModel {
  key: string;
  name: string;
  tag?: string;
}

export interface PromptSendMeta {
  attachments: string[];
  model?: PromptModel;
  effort: string;
}

export interface PromptBarProps {
  placeholder?: string;
  sources?: PromptSource[];
  commands?: PromptCommand[];
  models?: PromptModel[];
  defaultModel?: string;
  efforts?: string[];
  defaultEffort?: string;
  onEffortChange?: (effort: string) => void;
  busy?: boolean;
  onSend?: (text: string, meta: PromptSendMeta) => void;
  onStop?: () => void;
  onAttach?: () => string | string[] | Promise<string | string[] | null | undefined>;
  onDictate?: () => string | Promise<string | null | undefined>;
  background?: string;
  color?: string;
  menuBackground?: string;
  sparkColor?: string;
  sparkBoost?: number;
  width?: number | string;
  radius?: number;
  maxRows?: number;
  morphDuration?: number;
  squash?: number;
  tilt?: number;
  pressScale?: number;
  className?: string;
}

declare const PromptBar: ComponentType<PromptBarProps>;
export default PromptBar;
