import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** Awaits an `openapi-fetch` request of the platform; a body that is not JSON is `internal` (`502`). */
export const answerOf: IJsonApiClient["answerOf"] = (...args) => usePlatformClient().answerOf(...args);
