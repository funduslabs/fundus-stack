import { createJsonApiClient } from "../../api/services/createJsonApiClient.ts";
import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import type { IMemoized } from "../../core/interfaces/IMemoized.ts";
import { memoize } from "../../core/services/memoize.ts";

/** The JSON:API client core of `@fundusstack/platform-sdk/api`, naming the platform in its errors. */
export const usePlatformClient: IMemoized<IJsonApiClient> = memoize(() =>
  createJsonApiClient({ service: "platform" }),
);
