import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";
import { useFieldControl } from "./Field.tsx";

/** Shared look of checked, tactile "keys" (checkbox, radio). */
export const toggleKeyClasses = [
  "border border-border-strong bg-control key-sheen shadow-raised transition-[background-color,border-color,box-shadow,scale] duration-100",
  "hover:border-fg-subtle active:scale-95 focus-ring disabled:pointer-events-none disabled:opacity-50",
  "data-[state=checked]:border-transparent data-[state=checked]:bg-accent data-[state=checked]:bg-linear-to-b data-[state=checked]:from-white/15 data-[state=checked]:to-white/0 data-[state=checked]:text-on-accent data-[state=checked]:shadow-accent",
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
}: CheckboxProps) {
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
        "group grid size-[1.125rem] shrink-0 place-items-center rounded-[5px]",
        toggleKeyClasses,
        "data-[state=indeterminate]:border-transparent data-[state=indeterminate]:bg-accent data-[state=indeterminate]:text-on-accent data-[state=indeterminate]:shadow-accent",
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
