import { hasOnlyJsonApiParameters } from "./hasOnlyJsonApiParameters.ts";
import type { IAcceptsMediaTypeArgs } from "../interfaces/IAcceptsMediaTypeArgs.ts";
import { JSON_API_MEDIA_TYPE } from "../constants/JSON_API_MEDIA_TYPE.ts";
import { parseMediaType } from "./parseMediaType.ts";

/**
 * Whether the `Accept` header allows the response media type. No header
 * accepts everything. For JSON:API, a range of the JSON:API media type counts
 * only without parameters other than `ext` and `profile`.
 *
 * @param input - The `Accept` header, or `null` when there is none, and the media type of the response.
 * @returns `true` when the response may be sent.
 */
export function acceptsMediaType(input: IAcceptsMediaTypeArgs): boolean {
  if (input.accept === null || input.accept.trim() === "") return true;
  const wanted = parseMediaType(input.mediaType).essence;
  const [type] = wanted.split("/");
  return input.accept.split(",").some((range) => {
    const essence = parseMediaType(range).essence;
    if (essence === "*/*" || essence === `${type}/*`) return true;
    if (essence !== wanted) return false;
    return wanted !== JSON_API_MEDIA_TYPE || hasOnlyJsonApiParameters(range);
  });
}
