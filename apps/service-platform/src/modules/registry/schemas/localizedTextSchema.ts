import { z } from "zod";

/**
 * The OpenAPI component `LocalizedText`: a text in English, German and
 * possibly further languages.
 */
export const localizedTextSchema = z.looseObject({ en: z.string(), de: z.string() });
