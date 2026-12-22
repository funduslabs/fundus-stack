import type { ISecretRight } from "../interfaces/ISecretRight.ts";

/** The rights on a folder, from seeing its secrets to managing it. */
export const SECRET_RIGHTS = [
  "list",
  "use",
  "reveal",
  "write",
  "manage",
] as const satisfies readonly ISecretRight[];
