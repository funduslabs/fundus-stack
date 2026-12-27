import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Wraps `fetch` so that redirects are refused and a platform request that
 * cannot be sent is answered with an error document naming the platform.
 *
 * @param args - The `fetch` function to wrap, as the JSON:API client takes it.
 * @returns A `fetch` function that refuses redirects and turns a failed send into an error answer.
 */
export const reachPlatform: IJsonApiClient["reach"] = (...args) => usePlatformClient().reach(...args);
