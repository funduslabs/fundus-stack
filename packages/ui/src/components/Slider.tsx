import { Slider as SliderPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";
import { useFieldControl } from "./Field.tsx";

export interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /**
   * Accessible names of the thumbs, e.g. `["Minimum", "Maximum"]` for a range.
   * Inside a `Field`, a single thumb is labelled by the field label.
   */
  thumbLabels?: readonly string[];
}

/** Pick a number (one thumb) or a range (two thumbs) on a track. */
export function Slider({ thumbLabels, className, value, defaultValue, disabled, ...props }: SliderProps) {
  const { labelId, id } = useFieldControl({});
  const count = (value ?? defaultValue ?? [0]).length;
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      className={cn(
        "relative flex w-full cursor-pointer touch-none select-none items-center data-disabled:cursor-default data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-sunken shadow-pressed data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-accent data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {Array.from({ length: count }, (_, index) => (
        <SliderPrimitive.Thumb
          // oxlint-disable-next-line react/no-array-index-key -- thumbs are positional
          key={index}
          id={index === 0 ? id : undefined}
          aria-label={thumbLabels?.[index]}
          aria-labelledby={thumbLabels?.[index] ? undefined : labelId}
          className={cn(
            "block size-[1.125rem] rounded-full border border-border-strong bg-white bg-linear-to-b from-white to-[#f1f1f4] shadow-raised",
            "cursor-grab transition-[scale,box-shadow] duration-100 hover:scale-110 active:scale-95 active:cursor-grabbing focus-ring",
            "data-disabled:cursor-default data-disabled:hover:scale-100",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
