import type { JSX } from "react";
import type { IMutedTextProps } from "../interfaces/IMutedTextProps.ts";

/**
 * A secondary text of a table cell.
 *
 * @param props The text.
 * @returns The text in the muted colour.
 */
export function MutedText({ text }: IMutedTextProps): JSX.Element {
  return <span className="text-fg-muted">{text}</span>;
}
