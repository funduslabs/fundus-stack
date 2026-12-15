import { Switch as SwitchPrimitive } from "radix-ui";
import type { JSX } from "react";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { ISwitchProps } from "../interfaces/ISwitchProps.ts";
import { SWITCH_CLASSES } from "../constants/SWITCH_CLASSES.ts";
import { SWITCH_THUMB_CLASSES } from "../constants/SWITCH_THUMB_CLASSES.ts";

import { cn } from "../services/cn.ts";

/**
 * An on/off toggle for settings that apply immediately.
 *
 * @param props See {@link ISwitchProps}.
 * @returns The switch.
 */
export function Switch({
  size = "md",
  className,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: ISwitchProps): JSX.Element {
  const { labelId: _labelId, ...control } = useFieldControl({
    id,
    required,
    disabled,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  });
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(SWITCH_CLASSES, size === "md" ? "h-6 w-10" : "h-5 w-8", className)}
      {...control}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          SWITCH_THUMB_CLASSES,
          size === "md"
            ? "size-5 data-[state=checked]:translate-x-4"
            : "size-4 data-[state=checked]:translate-x-3",
        )}
      />
    </SwitchPrimitive.Root>
  );
}
