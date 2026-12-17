import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../../../constants/JSON_API.ts";
import type { ISignInDocument } from "../interfaces/ISignInDocument.ts";
import type { ISignInRequest } from "../interfaces/ISignInRequest.ts";
import { createIdempotencyKey } from "./createIdempotencyKey.ts";

/**
 * Sends a request of the sign-in API; a `POST` with a new `Idempotency-Key`.
 *
 * @param fetch The platform's `fetch`, which throws a `FundusError` for an error answer.
 * @param path The path of the sign-in or the operation.
 * @param request The method and the document to send.
 * @returns The sign-in the platform answers.
 */
export async function sendSignInRequest(
  fetch: PlatformFetch,
  path: string,
  request: ISignInRequest,
): Promise<ISignInDocument> {
  const headers = new Headers({ accept: JSON_API });
  if (request.method === "POST") headers.set("idempotency-key", createIdempotencyKey());
  if (request.body !== undefined) headers.set("content-type", JSON_API);
  const response = await fetch(path, {
    method: request.method,
    headers,
    ...(request.body === undefined ? {} : { body: JSON.stringify(request.body) }),
  });
  const document: ISignInDocument = await response.json();
  return document;
}
