import type { IncomingMessage } from "node:http";
import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import { parseJsonObject } from "./parseJsonObject.ts";
import { readBody } from "./readBody.ts";

/**
 * Reads a request body as a JSON object; `400` `invalid_request` when it is not one.
 *
 * @param request - The incoming request, read to its end.
 * @returns The parsed object, or `invalid_request` pointing at the document's root.
 */
export async function readJsonBody(
  request: IncomingMessage,
): Promise<IResult<Record<string, unknown>, IFakeError>> {
  return parseJsonObject(await readBody(request));
}
