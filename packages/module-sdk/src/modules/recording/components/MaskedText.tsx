import type { JSX } from "react";
import type { IMaskedTextProps } from "../interfaces/IMaskedTextProps.ts";
import { MaskedTextContext } from "../providers/MaskedTextContext.ts";

/**
 * Takes the mark from the fixed texts in its content: the options of a
 * field, whose text a recording must not show once one is chosen.
 *
 * @param props See {@link IMaskedTextProps}.
 * @returns The content, all of it masked in recordings.
 */
export function MaskedText({ children }: IMaskedTextProps): JSX.Element {
  return <MaskedTextContext.Provider value={true}>{children}</MaskedTextContext.Provider>;
}
