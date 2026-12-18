import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";
import type { RelationshipsWritten } from "../interfaces/RelationshipsWritten.ts";

/** The `Fundus-ZedToken` of a relationship write; a write without one is an `internal` error. */
export function readZedToken(response: Response): IResult<RelationshipsWritten, IApiError> {
  const zedToken = response.headers.get("fundus-zedtoken");
  if (zedToken === null || zedToken === "") {
    return err(
      platformError("internal", "The platform answered a relationship write without Fundus-ZedToken."),
    );
  }
  return ok({ zedToken });
}
