import { Slider as SliderPrimitive } from "radix-ui";
import type { JSX } from "react";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { ISliderProps } from "../interfaces/ISliderProps.ts";
import { SLIDER_THUMB_CLASSES } from "../constants/SLIDER_THUMB_CLASSES.ts";
import { cn } from "../services/cn.ts";

/**
 * Pick a number (one thumb) or a range (two thumbs) on a track.
 *
 * @param props See {@link ISliderProps}.
 * @returns The track with its thumbs.
 */
export function Slider({
  thumbLabels,
  className,
  value,
  defaultValue,
  disabled,
  ...props
}: ISliderProps): JSX.Element {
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
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-sunken shadow-sunken data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-accent data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {Array.from({ length: count }, (_, index) => (
        <SliderPrimitive.Thumb
          // oxlint-disable-next-line react/no-array-index-key -- thumbs are positional
          key={index}
          id={index === 0 ? id : undefined}
          aria-label={thumbLabels?.[index]}
          aria-labelledby={thumbLabels?.[index] ? undefined : labelId}
          className={SLIDER_THUMB_CLASSES}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
