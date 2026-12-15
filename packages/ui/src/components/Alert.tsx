import { cva, type VariantProps } from "class-variance-authority";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import type { ComponentProps, JSX, ReactNode } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";
import { IconButton } from "./IconButton.tsx";
import type { ClassProp } from "class-variance-authority/types";

const alertVariants: (
  props?: {
    tone?: "info" | "neutral" | "success" | "warning" | "danger" | null | undefined;
  } & ClassProp,
) => string = cva("flex items-start gap-3 rounded-lg border p-4 text-base shadow-sunken", {
  variants: {
    tone: {
      neutral: "border-border bg-surface-sunken text-fg [&>svg]:text-fg-muted",
      info: "border-info/25 bg-info-subtle text-fg [&>svg]:text-info",
      success: "border-success/25 bg-success-subtle text-fg [&>svg]:text-success",
      warning: "border-warning/30 bg-warning-subtle text-fg [&>svg]:text-warning",
      danger: "border-danger/25 bg-danger-subtle text-fg [&>svg]:text-danger",
    },
  },
  defaultVariants: { tone: "neutral" },
});

const icons = { neutral: Info, info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleX };

export interface AlertProps extends Omit<ComponentProps<"div">, "title">, VariantProps<typeof alertVariants> {
  title?: ReactNode;
  /** Replace the default icon, or `null` for none. */
  icon?: ReactNode;
  actions?: ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** Accessible name of the close button; "Dismiss" in the page's language by default. */
  dismissLabel?: string;
}

/**
 * An inline message about the surrounding content. Pass `role="alert"` when it
 * appears in response to an action and must be announced immediately.
 */
export function Alert({
  tone,
  title,
  icon,
  actions,
  onDismiss,
  dismissLabel,
  className,
  children,
  ...props
}: AlertProps): JSX.Element {
  const t = useUiTranslation();
  const DefaultIcon = icons[tone ?? "neutral"];
  return (
    <div data-slot="alert" className={cn(alertVariants({ tone }), className)} {...props}>
      {icon === undefined ? <DefaultIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> : icon}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="text-fg-muted">{children}</div>}
        {actions && <div className="mt-2 flex items-center gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <IconButton
          label={dismissLabel ?? t("alert.dismiss")}
          icon={<X />}
          size="sm"
          className="-my-1 -mr-1"
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
