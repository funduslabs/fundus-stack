import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";
import { useFieldControl } from "./Field.tsx";

/** Shared look of checkable keys (checkbox, radio). */
export const toggleKeyClasses: string = [
  "border border-border-strong bg-control shadow-raised transition-[background-color,border-color,box-shadow,scale] duration-100",
  "hover:border-fg-subtle active:scale-95 focus-ring disabled:pointer-events-none disabled:opacity-50",
  "data-[state=checked]:border-transparent data-[state=checked]:bg-accent data-[state=checked]:text-on-accent",
  "aria-invalid:border-danger",
].join(" ");

export type CheckboxProps = ComponentProps<typeof CheckboxPrimitive.Root>;

/** A checkbox. Supports `checked="indeterminate"` for "some selected". */
export function Checkbox({
  className,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: CheckboxProps): JSX.Element {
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
        toggleKeyClasses,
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
