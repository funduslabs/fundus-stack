import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/**
 * The `ApiError` of a platform error answer: `code` and `detail` of its first
 * error object, the HTTP status, every error object and `Retry-After`.
 */
export const toPlatformError: JsonApiClient["toError"] = platformClient.toError;
