import { FundusError } from "@fundusstack/core";
import type { RelationshipsWritten } from "../interfaces/RelationshipsWritten.ts";

/** The `Fundus-ZedToken` of a relationship write; a write without one is an `internal` error. */
export function readZedToken(response: Response): RelationshipsWritten {
  const zedToken = response.headers.get("fundus-zedtoken");
  if (zedToken === null || zedToken === "") {
    throw new FundusError("internal", "The platform answered a relationship write without Fundus-ZedToken.");
  }
  return { zedToken };
}
