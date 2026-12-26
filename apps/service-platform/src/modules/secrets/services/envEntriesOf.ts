import { parseEnv } from "node:util";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isSecretName } from "@fundusstack/platform-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { IMPORT_LIMIT } from "../constants/IMPORT_LIMIT.ts";
import { invalidEnvFileError } from "../errors/invalidEnvFileError.ts";
import type { IEnvEntry } from "../interfaces/IEnvEntry.ts";
import { secretValueSchema } from "../schemas/secretValueSchema.ts";
import { lineInEnvFile } from "./lineInEnvFile.ts";

/**
 * Reads the secrets of a `.env` file, as Node.js reads one: comments, empty
 * lines, `export`, quotes and values of several lines; the last of a
 * repeated name counts.
 *
 * @param content - The content of the file.
 * @returns The entries, or `422` when one cannot be a secret, there is none or there are too many.
 */
export function envEntriesOf(content: string): IResult<IEnvEntry[], IRequestError> {
  const entries = Object.entries(parseEnv(content)).map(([name, value = ""]) => ({ name, value }));
  if (entries.length === 0) return err(invalidEnvFileError("The file holds no NAME=value."));
  if (entries.length > IMPORT_LIMIT) {
    return err(invalidEnvFileError(`The file holds more than ${IMPORT_LIMIT} secrets.`));
  }
  const badName = entries.find(({ name }) => !isSecretName(name));
  if (badName !== undefined) {
    const place = lineInEnvFile(content, badName.name);
    return err(
      invalidEnvFileError(`The name in ${place} is not valid: use capital letters, digits and underscores.`),
    );
  }
  const badValue = entries.find(({ value }) => !secretValueSchema.safeParse(value).success);
  if (badValue === undefined) return ok(entries);
  const place = lineInEnvFile(content, badValue.name);
  return err(invalidEnvFileError(`The value in ${place} is not text of at most 64 KiB.`));
}
