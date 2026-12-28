import type { JSX } from "react";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { ISelectionSummaryProps } from "../interfaces/ISelectionSummaryProps.ts";

/**
 * How many roles or permissions are chosen in a dialog, on the left of its footer.
 *
 * @param props The kind and the number.
 * @returns The text, which screen readers announce when it changes.
 */
export function SelectionSummary({ kind, count }: ISelectionSummaryProps): JSX.Element {
  const t = useAccessText();
  return (
    <output className="text-sm text-fg-muted tabular-nums max-sm:order-last sm:me-auto sm:self-center">
      {t(ACCESS_KIND_TEXTS[kind].selected, { count })}
    </output>
  );
}
