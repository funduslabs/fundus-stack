import { CircleCheck, CircleX, Cloud, Info, type LucideIcon, TriangleAlert } from "lucide-react";

/** The icon of each tone of an `Alert`. */
export const ALERT_ICONS: Readonly<
  Record<"neutral" | "info" | "success" | "warning" | "danger" | "external", LucideIcon>
> = {
  neutral: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleX,
  external: Cloud,
} as const;
