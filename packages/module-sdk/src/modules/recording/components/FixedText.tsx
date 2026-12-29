import { type JSX, useContext } from "react";
import type { IFixedTextProps } from "../interfaces/IFixedTextProps.ts";
import { MaskedTextContext } from "../providers/MaskedTextContext.ts";

/**
 * A text that a recording of the screen leaves readable. Not exported: only
 * `createFixedText` renders it, which takes the text from the translations,
 * so no value of the API can get the mark.
 *
 * @param props See {@link IFixedTextProps}.
 * @returns The text in an element of its own; without one where fixed texts are masked.
 */
export function FixedText({ text }: IFixedTextProps): JSX.Element {
  const isMasked = useContext(MaskedTextContext);
  return isMasked ? <>{text}</> : <span data-recording="fixed-text">{text}</span>;
}
