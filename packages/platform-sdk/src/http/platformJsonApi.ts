import { createJsonApiClient, type JsonApiClient } from "@fundusstack/api-client";

/** The JSON:API client core of `@fundusstack/api-client`, naming the platform in its errors. */
const platformClient = createJsonApiClient({ service: "platform" });

export const answerOf: JsonApiClient["answerOf"] = platformClient.answerOf;
export const listOperations: JsonApiClient["listOperations"] = platformClient.listOperations;
export const malformedAnswer: JsonApiClient["malformedAnswer"] = platformClient.malformedAnswer;
export const readDocument: JsonApiClient["readDocument"] = platformClient.readDocument;
export const reachPlatform: JsonApiClient["reach"] = platformClient.reach;
export const readPages: JsonApiClient["readPages"] = platformClient.readPages;
export const readResource: JsonApiClient["readResource"] = platformClient.readResource;
export const readResourcePage: JsonApiClient["readResourcePage"] = platformClient.readResourcePage;
export const toPlatformError: JsonApiClient["toError"] = platformClient.toError;
export const toResource: JsonApiClient["toResource"] = platformClient.toResource;
