import type { JSX } from "react";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { ITextareaProps } from "../interfaces/ITextareaProps.ts";
import { cn } from "../services/cn.ts";

/**
 * Multi-line text input.
 *
 * @param props See {@link ITextareaProps}; inside a `Field`, id, description and state come from the field.
 * @returns The text area.
 */
export function Textarea({
  shouldAutoResize = false,
  className,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: ITextareaProps): JSX.Element {
  const { labelId: _labelId, ...control } = useFieldControl({
    id,
    required,
    disabled,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  });
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full min-w-0 resize-y rounded-md border border-border bg-field px-3 py-2 text-base text-fg shadow-sunken",
        "transition-[border-color,box-shadow] duration-100 placeholder:text-fg-subtle hover:border-border-strong",
        "focus-visible:border-accent focus-visible:inset-ring-1 focus-visible:inset-ring-accent focus-visible:outline-hidden",
        "aria-invalid:border-danger aria-invalid:focus-visible:border-danger aria-invalid:focus-visible:inset-ring-danger",
        "[&[readonly]]:bg-surface-sunken [&[readonly]]:bg-none [&[readonly]]:shadow-none [&[readonly]]:not-focus-visible:hover:border-border",
        "[&[readonly]]:focus-visible:border-fg-muted [&[readonly]]:focus-visible:inset-ring-0",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-sunken disabled:bg-none disabled:text-fg-muted disabled:hover:border-border",
        shouldAutoResize && "field-sizing-content resize-none",
        className,
      )}
      {...control}
      {...props}
    />
  );
}
