import { X } from "lucide-react";
import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IAlertProps } from "../interfaces/IAlertProps.ts";
import { AlertContext } from "../providers/AlertContext.ts";
import { alertVariants } from "../services/alertVariants.ts";
import { ALERT_ICONS } from "../constants/ALERT_ICONS.ts";
import { cn } from "../services/cn.ts";
import { IconButton } from "./IconButton.tsx";

/**
 * An inline message about the surrounding content. Pass `role="alert"` when it
 * appears in response to an action and must be announced immediately.
 *
 * Links in it are never in the accent colour, which clashes with the coloured background: a `Link` inside
 * takes the colour of the text and shows a chevron, without a prop. Use `Link`, not a bare `<a>`.
 *
 * @param props See {@link IAlertProps}.
 * @returns The message, with its icon, actions and close button.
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
}: IAlertProps): JSX.Element {
  const t = useUiTranslation();
  const DefaultIcon = ALERT_ICONS[tone ?? "neutral"];
  return (
    <div data-slot="alert" className={cn(alertVariants({ tone }), className)} {...props}>
      {icon === undefined ? <DefaultIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> : icon}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && <p className="font-medium">{title}</p>}
        <AlertContext value>
          {children && <div className="text-fg-muted">{children}</div>}
          {actions && <div className="mt-2 flex items-center gap-2">{actions}</div>}
        </AlertContext>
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
