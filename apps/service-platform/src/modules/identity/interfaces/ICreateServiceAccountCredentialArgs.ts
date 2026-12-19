import type { z } from "zod";
import type { serviceAccountCredentialsCreateDocumentSchema } from "../schemas/serviceAccountCredentialsCreateDocumentSchema.ts";

/**
 * A credential to create for a service account: the attributes of its
 * document and the service account of the path.
 */
export interface ICreateServiceAccountCredentialArgs extends Readonly<
  z.infer<typeof serviceAccountCredentialsCreateDocumentSchema>["data"]["attributes"]
> {
  /** The service account of the path. */
  readonly serviceAccountId: string;
}
