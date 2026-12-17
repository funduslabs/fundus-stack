import { checkDocumentId, type DocumentIdInput } from "@fundusstack/server";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `checkDocumentId` of `@fundusstack/server`, throwing its error. */
export function assertDocumentId(input: DocumentIdInput): void {
  orThrowHttpError(checkDocumentId(input));
}
