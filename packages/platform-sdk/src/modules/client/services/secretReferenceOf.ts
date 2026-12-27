import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import type { ISecretLocation } from "../interfaces/ISecretLocation.ts";

/** `secret://<folder>/<NAME>` as the platform takes it; a segment `.` or `..` is refused. */
const REFERENCE =
  /^secret:\/\/(?=[^/]|$)(?<folder>(?:(?!\.{1,2}\/)[A-Za-z0-9_.-]+\/)*)[A-Z_][A-Z0-9_]{0,127}$/u;

/** The most characters of a folder's path with its leading `/`. */
const FOLDER_MAX_LENGTH = 512;

/**
 * The text of a reference. A malformed one is refused before anything is
 * sent: the platform would refuse the whole request, other secrets included.
 *
 * @param reference - The reference as text, or the folder and name it names.
 * @returns The reference as text, or `invalid_secret_reference`; the error does not repeat the text, which may be a value somebody stored in the wrong field.
 */
export function secretReferenceOf(reference: string | ISecretLocation): IResult<string, IApiError> {
  const text = typeof reference === "string" ? reference : textOf(reference);
  const folder = REFERENCE.exec(text)?.groups?.["folder"];
  // The folder's trailing `/` stands for the leading one of its path.
  if (folder === undefined || folder.length > FOLDER_MAX_LENGTH) {
    return err(
      platformError("invalid_secret_reference", "Not a secret reference; use secret://<folder>/<NAME>."),
    );
  }
  return ok(text);
}

/** The text of a folder and name. */
function textOf({ folder, name }: ISecretLocation): string {
  return `secret://${folder === "/" ? "" : `${folder.slice(1)}/`}${name}`;
}
