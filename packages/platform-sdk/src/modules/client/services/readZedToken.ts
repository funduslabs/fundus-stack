import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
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
