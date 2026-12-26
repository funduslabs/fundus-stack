import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isSecretPath } from "@fundusstack/platform-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { FOLDER_DEPTH_LIMIT } from "../constants/FOLDER_DEPTH_LIMIT.ts";
import { childPathOf } from "./childPathOf.ts";
import { pathChainOf } from "./pathChainOf.ts";

/**
 * The path of a new folder, if it is neither too long nor too deep.
 *
 * @param parentPath - The path of the folder above.
 * @param name - The name of the new folder.
 * @returns The path, or `422` `validation_failed`.
 */
export function newFolderPathOf(parentPath: string, name: string): IResult<string, IRequestError> {
  const path = childPathOf(parentPath, name);
  if (isSecretPath(path) && pathChainOf(path).length <= FOLDER_DEPTH_LIMIT + 1) return ok(path);
  return err({
    code: "validation_failed",
    detail: `The path would be too long: at most 512 characters and ${FOLDER_DEPTH_LIMIT} folders.`,
    source: { pointer: "/data/attributes/name" },
  });
}
