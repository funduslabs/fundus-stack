import type { ComponentProps, ReactNode } from "react";
import type { READOUT_SIZES } from "../constants/READOUT_SIZES.ts";

export interface IReadoutProps extends Omit<ComponentProps<"div">, "children"> {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  size?: keyof typeof READOUT_SIZES;
  /** Status LED in the corner of the display, e.g. for live values. */
  indicator?: ReactNode;
}
