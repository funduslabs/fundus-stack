import { answerOf } from "./answerOf.ts";
import { listOperations } from "./listOperations.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { nextCursor } from "./nextCursor.ts";
import { reachService } from "./reachService.ts";
import { readDocument } from "./readDocument.ts";
import { readPages } from "./readPages.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { toServiceError } from "../errors/toServiceError.ts";
import type { IJsonApiClient } from "../interfaces/IJsonApiClient.ts";
import type { ICreateJsonApiClientArgs } from "../interfaces/ICreateJsonApiClientArgs.ts";

/**
 * The JSON:API client core of one service's SDK, every error naming the
 * service: `createJsonApiClient({ service: "platform" })`. A blank name is
 * written as "service".
 *
 * @param input - The name of the service.
 * @returns The client core.
 */
export function createJsonApiClient(input: ICreateJsonApiClientArgs): IJsonApiClient {
  const service =
    typeof input.service === "string" && input.service.trim() !== "" ? input.service : "service";
  return {
    reach: (fetchFunction) => reachService(service, fetchFunction),
    answerOf: (request) => answerOf(service, request),
    toError: (response, body) => toServiceError(service, response, body),
    malformedAnswer: (operation) => malformedAnswer(service, operation),
    toResource: (value, reading) => toResource(service, value, reading),
    nextCursor: (link, operation) => nextCursor(service, link, operation),
    readDocument: (request, operation, toItem) => readDocument(service, { request, operation, toItem }),
    readResource: (request, reading) =>
      readDocument(service, {
        request,
        operation: reading.operation,
        toItem: (value) => toResource(service, value, reading),
      }),
    readResourcePage: (request, operation, toItem) =>
      readResourcePage(service, { request, operation, toItem }),
    readPages: (readPage) => readPages(service, readPage),
    listOperations: (readPage) => listOperations(service, readPage),
  };
}
