import type { ComponentProps, ReactNode } from "react";
import type { READOUT_SIZES } from "../constants/READOUT_SIZES.ts";

export interface IReadoutProps extends Omit<ComponentProps<"div">, "children"> {
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly unit?: ReactNode;
  readonly size?: keyof typeof READOUT_SIZES;
  /** Status LED in the corner of the display, e.g. for live values. */
  readonly indicator?: ReactNode;
}
