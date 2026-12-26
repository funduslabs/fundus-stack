import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IApiOperationOfArgs } from "../interfaces/IApiOperationOfArgs.ts";
import type { IApiResponse } from "../interfaces/IApiResponse.ts";
import { apiResponseOf } from "./apiResponseOf.ts";

/**
 * One operation of a path item with its documented responses, effective
 * security requirements (the document's when the operation states none),
 * servers and declared events.
 *
 * @param input - The OpenAPI document, its `$defs`, the path, the method and the operation object.
 * @returns The operation, or `invalid_config` without `operationId` or for a reference the document cannot resolve.
 */
export function apiOperationOf(input: IApiOperationOfArgs): IResult<IApiOperation, IError<"invalid_config">> {
  const { document, path, method, operation } = input;
  if (operation.operationId === undefined) {
    return err({ code: "invalid_config", detail: `${method.toUpperCase()} ${path} has no operationId.` });
  }
  const responses: Record<string, IApiResponse> = {};
  for (const [status, response] of Object.entries(operation.responses ?? {})) {
    const read = apiResponseOf(input, response);
    if (!read.isOk) return read;
    responses[status] = read.value;
  }
  return ok({
    operationId: operation.operationId,
    method: method.toUpperCase(),
    path,
    responses,
    security: securityOf(operation.security ?? document.security ?? []),
    servers: (operation.servers ?? []).flatMap((server) => (server.url === undefined ? [] : [server.url])),
    ...(operation["x-fundus-events"] === undefined ? {} : { events: operation["x-fundus-events"] }),
  });
}

/**
 * The security alternatives of an operation by scheme names; none when an
 * alternative is empty (`{}`), which makes credentials optional.
 */
function securityOf(requirements: readonly Readonly<Record<string, unknown>>[]): string[][] {
  const alternatives = requirements.map((requirement) => Object.keys(requirement));
  return alternatives.some((names) => names.length === 0) ? [] : alternatives;
}
