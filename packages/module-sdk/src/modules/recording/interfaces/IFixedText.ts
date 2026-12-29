import type { ReactNode } from "react";

/**
 * Returns a text by its key, marked as fixed: a recording of the screen
 * leaves it readable. It takes no values, and a text with a placeholder and
 * a key without a text come back without the mark.
 */
export type IFixedText<TKey extends string> = (key: TKey) => ReactNode;
