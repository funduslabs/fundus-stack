import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { ROOT_PATH } from "../constants/ROOT_PATH.ts";
import type { ICreateSecretFolderArgs } from "../interfaces/ICreateSecretFolderArgs.ts";
import type { IFolderBacking } from "../interfaces/IFolderBacking.ts";
import { readSecretSource } from "./readSecretSource.ts";

/**
 * Whether the caller may open a source with a new folder: whoever manages
 * sources. A source deleted meanwhile is caught by the foreign key.
 *
 * @param context - The context of the request.
 * @param input - The new folder.
 * @returns What backs the folder, `403` without `platform.manage_secrets`, or `422` for an unknown source.
 */
export async function assertSourceUsable(
  context: IRequestContext,
  input: ICreateSecretFolderArgs,
): Promise<IResult<IFolderBacking, IRequestError>> {
  const { sourceId, sourcePath } = input;
  if (sourceId === undefined) return ok({ sourceId: null, sourcePath: null });
  const source = await readSecretSource(context, { sourceId });
  if (source.isOk) return ok({ sourceId, sourcePath: sourcePath ?? ROOT_PATH });
  if (source.error.code !== "not_found") return source;
  return err({
    code: "validation_failed",
    detail: "The secret source does not exist.",
    source: { pointer: "/data/relationships/source/data/id" },
  });
}
