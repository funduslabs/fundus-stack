import { parseMediaType } from "./parseMediaType.ts";

const ALLOWED_PARAMETERS = new Set(["ext", "profile"]);

/**
 * Whether a JSON:API media type carries only the parameters JSON:API allows
 * (`ext`, `profile`). Any other parameter means `415` (request) or `406`
 * (`Accept`).
 */
export function hasOnlyJsonApiParameters(mediaType: string): boolean {
  return parseMediaType(mediaType).parameters.every((parameter) => ALLOWED_PARAMETERS.has(parameter));
}
