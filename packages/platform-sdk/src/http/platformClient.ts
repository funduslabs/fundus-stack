import { createJsonApiClient, type JsonApiClient } from "@fundusstack/api-client";

/** The JSON:API client core of `@fundusstack/api-client`, naming the platform in its errors. */
export const platformClient: JsonApiClient = createJsonApiClient({ service: "platform" });
