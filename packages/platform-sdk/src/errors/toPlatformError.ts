import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * The `ApiError` of a platform error answer: `code` and `detail` of its first
 * error object, the HTTP status, every error object and `Retry-After`.
 */
export const toPlatformError: IJsonApiClient["toError"] = (...args) => usePlatformClient().toError(...args);
