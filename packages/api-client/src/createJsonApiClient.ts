import { FundusError } from "@fundusstack/core";
import { answerOf } from "./http/answerOf.ts";
import { listOperations } from "./http/listOperations.ts";
import { malformedAnswer } from "./http/malformedAnswer.ts";
import { nextCursor } from "./http/nextCursor.ts";
import { reachService } from "./http/reachService.ts";
import { readDocument } from "./http/readDocument.ts";
import { readPages } from "./http/readPages.ts";
import { readResourcePage } from "./http/readResourcePage.ts";
import { toResource } from "./http/toResource.ts";
import { toServiceError } from "./http/toServiceError.ts";
import type { JsonApiClient } from "./interfaces/JsonApiClient.ts";
import type { JsonApiClientInput } from "./interfaces/JsonApiClientInput.ts";

/**
 * The JSON:API client core of one service's SDK, every error naming the
 * service: `createJsonApiClient({ service: "platform" })`.
 */
export function createJsonApiClient({ service }: JsonApiClientInput): JsonApiClient {
  if (typeof service !== "string" || service.trim() === "") {
    throw new FundusError("bad_request", "The JSON:API client names no service.");
  }
  return {
    reach: (fetchFunction) => reachService(service, fetchFunction),
    answerOf: (request) => answerOf(service, request),
    toError: (response, body) => toServiceError(service, response, body),
    malformedAnswer: (operation) => malformedAnswer(service, operation),
    toResource: (value, reading) => toResource(service, value, reading),
    nextCursor: (link, operation) => nextCursor(service, link, operation),
    readDocument: (request, operation, toItem) => readDocument(service, request, operation, toItem),
    readResource: (request, reading) =>
      readDocument(service, request, reading.operation, (value) => toResource(service, value, reading)),
    readResourcePage: (request, operation, toItem) => readResourcePage(service, request, operation, toItem),
    readPages: (readPage) => readPages(service, readPage),
    listOperations: (readPage) => listOperations(service, readPage),
  };
}
