import { createJsonApiClient } from "@funduslabs/api-client";

/** The JSON:API client core of `@funduslabs/api-client`, naming the platform in its errors. */
export const {
  answerOf,
  listOperations,
  malformedAnswer,
  readDocument,
  reach: reachPlatform,
  readPages,
  readResource,
  readResourcePage,
  toError: toPlatformError,
  toResource,
} = createJsonApiClient({ service: "platform" });
