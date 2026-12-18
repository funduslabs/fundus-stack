import type { JsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Wraps `fetch` so that redirects are refused and a platform request that
 * cannot be sent is answered with an error document naming the platform.
 */
export const reachPlatform: JsonApiClient["reach"] = (...args) => usePlatformClient().reach(...args);
