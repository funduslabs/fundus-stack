import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Awaits an `openapi-fetch` request of the platform; a body that is not JSON is `internal` (`502`).
 *
 * @param args - The pending request, as `answerOf` of the JSON:API client takes it.
 * @returns The answer's data, error and response, or the error of a request that failed.
 */
export const answerOf: IJsonApiClient["answerOf"] = (...args) => usePlatformClient().answerOf(...args);
