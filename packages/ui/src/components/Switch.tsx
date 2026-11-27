import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";
import { useFieldControl } from "./Field.tsx";

export interface SwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  size?: "sm" | "md";
}

/** An on/off toggle for settings that apply immediately. */
export function Switch({
  size = "md",
  className,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: SwitchProps) {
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
      className={cn(
        "group inline-flex shrink-0 items-center rounded-full border border-border-strong bg-surface-sunken p-px shadow-pressed",
        "transition-[background-color,border-color] duration-150 focus-ring disabled:pointer-events-none disabled:opacity-50",
        "data-[state=checked]:border-transparent data-[state=checked]:bg-accent data-[state=checked]:shadow-[inset_0_1px_2px_rgb(0_0_0/0.2)]",
        size === "md" ? "h-6 w-10" : "h-5 w-8",
        className,
      )}
      {...control}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block rounded-full bg-white bg-linear-to-b from-white to-[#f1f1f4]",
          "shadow-[0_1px_2px_rgb(0_0_0/0.25),0_0_0_0.5px_rgb(0_0_0/0.1)] transition-transform duration-200 ease-spring",
          "group-active:scale-x-110",
          size === "md"
            ? "size-5 data-[state=checked]:translate-x-4"
            : "size-4 data-[state=checked]:translate-x-3",
        )}
      />
    </SwitchPrimitive.Root>
  );
}
