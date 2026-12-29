import { Label as LabelPrimitive } from "radix-ui";
import { type JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ILabelProps } from "../interfaces/ILabelProps.ts";
import { cn } from "../services/cn.ts";

/**
 * The label of a form control, dimmed while the control is disabled.
 *
 * @param props See {@link ILabelProps}.
 * @returns The label, with a required marker when `required`.
 */
export function Label({ required = false, className, children, ...props }: ILabelProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-0.5 text-base font-medium text-fg select-none",
        "peer-disabled:text-fg-muted group-data-[disabled=true]/field:text-fg-muted",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="text-danger-fg">
          {t.fixed("field.required")}
        </span>
      )}
    </LabelPrimitive.Root>
  );
}
