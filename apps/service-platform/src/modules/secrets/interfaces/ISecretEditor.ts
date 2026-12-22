import type { ISecret } from "./ISecret.ts";

/** Who changed a secret last, as its row stores it. */
export type ISecretEditor = Pick<ISecret, "updatedByType" | "updatedById">;
