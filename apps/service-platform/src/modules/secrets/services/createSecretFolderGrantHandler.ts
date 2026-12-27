import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { PRINCIPAL_SUBJECT_TYPES } from "../constants/PRINCIPAL_SUBJECT_TYPES.ts";
import type { ICreateSecretFolderGrantRequest } from "../interfaces/ICreateSecretFolderGrantRequest.ts";
import { createSecretFolderGrant } from "./createSecretFolderGrant.ts";
import { toSecretFolderGrantResource } from "./toSecretFolderGrantResource.ts";

/**
 * `createSecretFolderGrant`: gives a right on the folder of the path.
 *
 * @param context - The context of the request.
 * @param input - The validated path and document, and the directory.
 * @returns `201` with the grant.
 */
export async function createSecretFolderGrantHandler(
  context: IRequestContext,
  input: ICreateSecretFolderGrantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { attributes, relationships } = input.body.data;
  const principal = relationships.principal.data;
  const grant = await createSecretFolderGrant(context, {
    folderId: input.path.secretFolderId,
    right: attributes.right,
    subject: { subjectType: PRINCIPAL_SUBJECT_TYPES[principal.type], subjectId: principal.id },
    shouldIncludeSubteams: attributes.shouldIncludeSubteams ?? false,
    directory: input.directory,
  });
  if (!grant.isOk) return grant;
  return ok(createResourceResult({ status: 201, resource: toSecretFolderGrantResource(grant.value) }));
}
