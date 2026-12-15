import type { ComponentProps } from "react";
import type { CARD_FOOTER_TONES } from "../constants/CARD_FOOTER_TONES.ts";

/** Props of {@link CardFooter}. */
export interface ICardFooterProps extends ComponentProps<"div"> {
  /** `warning` and `danger` tint the footer, for a notice about the whole card, like a dialog footer. */
  readonly tone?: keyof typeof CARD_FOOTER_TONES;
}
