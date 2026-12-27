import { parseMediaType } from "./parseMediaType.ts";

const ALLOWED_PARAMETERS: readonly string[] = ["ext", "profile"] as const;

/**
 * Whether a JSON:API media type carries only the parameters JSON:API allows
 * (`ext`, `profile`). Any other parameter means `415` (request) or `406`
 * (`Accept`).
 *
 * @param mediaType - The media type with its parameters, as sent in a header.
 * @returns `true` when it has no parameter or only `ext` and `profile`.
 */
export function hasOnlyJsonApiParameters(mediaType: string): boolean {
  return parseMediaType(mediaType).parameters.every((parameter) => ALLOWED_PARAMETERS.includes(parameter));
}
