import type { ISecretsOperations } from "../../../interfaces/ISecretsOperations.ts";
import { removeAccessOfPrincipal } from "./removeAccessOfPrincipal.ts";

/** What other modules run of the secret store. */
export const SECRETS_OPERATIONS: ISecretsOperations = {
  removeAccessOfPrincipal,
} as const;
