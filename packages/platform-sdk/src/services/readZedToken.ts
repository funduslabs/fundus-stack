import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";
import type { IRelationshipsWritten } from "../interfaces/IRelationshipsWritten.ts";

/**
 * The `Fundus-ZedToken` of a relationship write; a write without one is an `internal` error.
 *
 * @param response - The platform's answer to the write.
 * @returns The zed token of the write, or `internal` when the header is missing or empty.
 */
export function readZedToken(response: Response): IResult<IRelationshipsWritten, IApiError> {
  const zedToken = response.headers.get("fundus-zedtoken");
  if (zedToken === null || zedToken === "") {
    return err(
      platformError("internal", "The platform answered a relationship write without Fundus-ZedToken."),
    );
  }
  return ok({ zedToken });
}
