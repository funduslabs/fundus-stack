import { isValidElement, type ReactNode } from "react";
import { FixedText } from "../components/FixedText.tsx";
import type { IFixedTextProps } from "../interfaces/IFixedTextProps.ts";

/**
 * The text of a label that is a string or a fixed text, for an accessible name.
 *
 * @param node The label.
 * @returns The text, or `undefined` for any other content.
 */
export function plainTextOf(node: ReactNode): string | undefined {
  if (typeof node === "string") return node;
  return isValidElement<IFixedTextProps>(node) && node.type === FixedText ? node.props.text : undefined;
}
