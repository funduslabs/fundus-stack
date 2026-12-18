import { hasOnlyJsonApiParameters } from "./hasOnlyJsonApiParameters.ts";
import type { MediaTypeCheckInput } from "../interfaces/MediaTypeCheckInput.ts";
import { jsonApiMediaType } from "../constants/jsonApiMediaType.ts";
import { parseMediaType } from "./parseMediaType.ts";

/**
 * Whether the `Accept` header allows the response media type. No header
 * accepts everything. For JSON:API, a range of the JSON:API media type counts
 * only without parameters other than `ext` and `profile`.
 */
export function acceptsMediaType(input: MediaTypeCheckInput): boolean {
  if (input.accept === null || input.accept.trim() === "") return true;
  const wanted = parseMediaType(input.mediaType).essence;
  const [type] = wanted.split("/");
  return input.accept.split(",").some((range) => {
    const essence = parseMediaType(range).essence;
    if (essence === "*/*" || essence === `${type}/*`) return true;
    if (essence !== wanted) return false;
    return wanted !== jsonApiMediaType || hasOnlyJsonApiParameters(range);
  });
}
