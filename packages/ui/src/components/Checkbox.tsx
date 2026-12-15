import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { JSX } from "react";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { ICheckboxProps } from "../interfaces/ICheckboxProps.ts";
import { TOGGLE_KEY_CLASSES } from "../constants/TOGGLE_KEY_CLASSES.ts";
import { cn } from "../services/cn.ts";

/**
 * A checkbox. Supports `checked="indeterminate"` for "some selected".
 *
 * @param props See {@link ICheckboxProps}; inside a `Field`, id, description and state come from the field.
 * @returns The checkbox.
 */
export function Checkbox({
  className,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: ICheckboxProps): JSX.Element {
  const { labelId: _labelId, ...control } = useFieldControl({
    id,
    required,
    disabled,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  });
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group grid size-[1.125rem] shrink-0 place-items-center rounded-sm",
        TOGGLE_KEY_CLASSES,
        "data-[state=indeterminate]:border-transparent data-[state=indeterminate]:bg-accent data-[state=indeterminate]:text-on-accent",
        className,
      )}
      {...control}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="grid place-items-center">
        <Check strokeWidth={3} className="size-3.5 group-data-[state=indeterminate]:hidden" />
        <Minus strokeWidth={3} className="hidden size-3.5 group-data-[state=indeterminate]:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
