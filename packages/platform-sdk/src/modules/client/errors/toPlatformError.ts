import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * The `ApiError` of a platform error answer: `code` and `detail` of its first
 * error object, the HTTP status, every error object and `Retry-After`.
 *
 * @param args - The error answer and its parsed body, as the JSON:API client takes them.
 * @returns The `ApiError` that describes the answer.
 */
export const toPlatformError: IJsonApiClient["toError"] = (...args) => usePlatformClient().toError(...args);
