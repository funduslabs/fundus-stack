import type { ReactNode } from "react";
import { FixedText } from "../components/FixedText.tsx";
import type { IFixedText } from "../interfaces/IFixedText.ts";
import type { IReadTemplate } from "../interfaces/IReadTemplate.ts";

/** A placeholder or a reference to another text, as i18next writes them. */
const INSERTED = /\{\{|\$t\(/u;

/**
 * The function that marks texts of our own translations as fixed, so that a
 * recording of the screen leaves them readable. Everything without the mark
 * is masked. It takes the key and never the text, so a value of the API, a
 * number or a date cannot get the mark:
 *
 * ```tsx
 * const fixed = createFixedText<ITextKey>((key, options) => i18n.t(key, options));
 * <Button>{fixed("server.delete")}</Button>;
 * ```
 *
 * @param read Reads a text of the translations by its key with its placeholders, the `t` of i18next.
 * @returns A function that returns the marked text of a key; a text with a placeholder stays without the mark.
 */
export function createFixedText<TKey extends string>(read: IReadTemplate<TKey>): IFixedText<TKey> {
  return function fixed(key): ReactNode {
    const text = read(key, { skipInterpolation: true });
    // i18next answers a key without a text with the key itself.
    return text === key || INSERTED.test(text) ? text : <FixedText text={text} />;
  };
}
