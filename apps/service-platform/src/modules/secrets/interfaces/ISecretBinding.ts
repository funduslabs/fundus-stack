import type { InferSelectModel } from "drizzle-orm";
import type { secretsBinding } from "../tables/secretsBinding.ts";

/** A binding of a secret to a service, with the place of the secret. */
export interface ISecretBinding extends InferSelectModel<typeof secretsBinding> {
  /** The path of the folder the secret is in. */
  readonly folderPath: string;
  /** The name of the secret. */
  readonly name: string;
}
