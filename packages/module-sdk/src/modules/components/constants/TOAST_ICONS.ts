import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";
import type { ComponentType } from "react";
import { Spinner } from "../components/Spinner.tsx";
import type { IToastVariant } from "../interfaces/IToastVariant.ts";

/** The icon of each variant of a toast, with its colour; `default` has none. */
export const TOAST_ICONS: Readonly<
  Record<
    IToastVariant,
    { readonly Icon: ComponentType<{ readonly className: string }>; readonly className: string } | null
  >
> = {
  default: null,
  success: { Icon: CircleCheck, className: "text-success" },
  error: { Icon: CircleX, className: "text-danger" },
  warning: { Icon: TriangleAlert, className: "text-warning" },
  info: { Icon: Info, className: "text-info" },
  loading: { Icon: Spinner, className: "text-fg-muted" },
} as const;
