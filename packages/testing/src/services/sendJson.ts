import type { ServerResponse } from "node:http";
import type { IJsonAnswer } from "../interfaces/IJsonAnswer.ts";

/**
 * Writes a JSON answer with its status, media type and headers.
 */
export function sendJson(response: ServerResponse, answer: IJsonAnswer): void {
  response
    .writeHead(answer.status, {
      "content-type": answer.contentType ?? "application/vnd.api+json",
      ...answer.headers,
    })
    .end(answer.body === undefined ? undefined : JSON.stringify(answer.body));
}
