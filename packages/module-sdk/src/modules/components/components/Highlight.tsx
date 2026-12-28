import type { JSX } from "react";
import type { IHighlightProps } from "../interfaces/IHighlightProps.ts";
import { splitByMatch } from "../services/splitByMatch.ts";

/**
 * A text with every match of a search marked, for the results of a search.
 *
 * @param props See {@link IHighlightProps}.
 * @returns The text.
 */
export function Highlight({ text, search }: IHighlightProps): JSX.Element {
  return (
    <>
      {splitByMatch(text, search).map((part, index) =>
        index % 2 === 1 ? (
          // oxlint-disable-next-line react/no-array-index-key -- the parts of a text have no identity
          <mark key={index} className="rounded-xs bg-warning/40 text-inherit">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
