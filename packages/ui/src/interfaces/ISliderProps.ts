import type { Slider as SliderPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/** Props of {@link Slider}. */
export interface ISliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /**
   * Accessible names of the thumbs, e.g. `["Minimum", "Maximum"]` for a range.
   * Inside a `Field`, a single thumb is labelled by the field label.
   */
  readonly thumbLabels?: readonly string[];
}
