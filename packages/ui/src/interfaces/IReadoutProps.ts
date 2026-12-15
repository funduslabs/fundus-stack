import type { ComponentProps, ReactNode } from "react";
import type { READOUT_SIZES } from "../constants/READOUT_SIZES.ts";

/** Props of {@link Readout}. */
export interface IReadoutProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the value measures, e.g. "CPU". */
  readonly label: ReactNode;
  /** The value, e.g. `42`. */
  readonly value: ReactNode;
  /** The unit after the value, e.g. "%". */
  readonly unit?: ReactNode;
  /** The size of the value; `md` by default. */
  readonly size?: keyof typeof READOUT_SIZES;
  /** Status LED in the corner of the display, e.g. for live values. */
  readonly indicator?: ReactNode;
}
