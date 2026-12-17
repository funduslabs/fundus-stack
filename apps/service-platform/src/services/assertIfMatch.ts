import { checkIfMatch, type IfMatchInput } from "@fundusstack/server";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `checkIfMatch` of `@fundusstack/server`, throwing its error. */
export function assertIfMatch(input: IfMatchInput): void {
  orThrowHttpError(checkIfMatch(input));
}
