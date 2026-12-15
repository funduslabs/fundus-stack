import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link FlipText}. */
export interface IFlipTextProps extends Omit<ComponentProps<"span">, "children"> {
  /** What is shown, e.g. the selected product's name. When it changes, the box turns. */
  readonly value: string;
  /** The content of the box's front, e.g. the name with a chevron; `value` by default. */
  readonly children?: ReactNode;
  /**
   * Where `value` stands in the list it was picked from. The box rolls
   * towards it: a later item turns up from below, an earlier one down from
   * above. Without it, the box always turns up from below.
   */
  readonly order?: number;
}
