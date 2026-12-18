import { createJsonApiClient, type IJsonApiClient } from "@fundusstack/api-client";
import { type IMemoized, memoize } from "@fundusstack/core";

/** The JSON:API client core of `@fundusstack/api-client`, naming the platform in its errors. */
export const usePlatformClient: IMemoized<IJsonApiClient> = memoize(() =>
  createJsonApiClient({ service: "platform" }),
);
