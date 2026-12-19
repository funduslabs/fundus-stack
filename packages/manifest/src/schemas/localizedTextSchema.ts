import { z } from "zod";

/** A language tag such as `en`, `de` or `pt-BR`. */
const LANGUAGE_PATTERN = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/u;

/** Characters that plain text must not contain: control characters and the start of markup. */
const NOT_PLAIN_PATTERN = /[\p{Cc}<]/u;

/**
 * A localized text: an object with at least `en` and `de`,
 * keyed by language tag, each plain text of 1 to `maxLength` characters
 * without control characters or markup.
 *
 * @param maxLength - The most characters one language's text may have.
 * @returns The zod schema of the localized text.
 */
export function localizedTextSchema(maxLength: number): z.ZodObject<
  {
    en: z.ZodString;
    de: z.ZodString;
  },
  z.core.$catchall<z.ZodString>
> {
  const text = z
    .string()
    .max(maxLength)
    .refine((value) => value.trim() !== "", "must not be empty.")
    .refine((value) => !NOT_PLAIN_PATTERN.test(value), "must be plain text.");
  return z
    .object({ en: text, de: text })
    .catchall(text)
    .superRefine((value, context) => {
      for (const language of Object.keys(value)) {
        if (LANGUAGE_PATTERN.test(language)) continue;
        context.addIssue({ code: "custom", path: [language], message: "must be a language tag." });
      }
    });
}
