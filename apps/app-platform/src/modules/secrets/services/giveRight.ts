import { FundusError } from "@fundusstack/platform-sdk/core";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { IGiveRightArgs } from "../interfaces/IGiveRightArgs.ts";
import type { ISecretsClient } from "../interfaces/ISecretsClient.ts";

/**
 * Gives somebody a right on a folder (`POST /secret-folders/{id}/secret-folder-grants`),
 * for a `mutationFn`. Whoever was given it meanwhile keeps it as it is.
 *
 * @param client The client of the platform API.
 * @param args The folder, the right and who gets it.
 */
export async function giveRight(client: ISecretsClient, args: IGiveRightArgs): Promise<void> {
  const { secretFolderId, right, principal, isIncludingSubteams } = args;
  const reach = principal.type === "teams" ? { shouldIncludeSubteams: isIncludingSubteams } : {};
  try {
    await client.POST("/api/platform/v1/secret-folders/{secretFolderId}/secret-folder-grants", {
      params: { path: { secretFolderId } },
      headers: JSON_API_WRITE,
      body: {
        data: {
          type: "secret-folder-grants",
          attributes: { right, ...reach },
          relationships: { principal: { data: { type: principal.type, id: principal.id } } },
        },
      },
    });
  } catch (error) {
    if (!(error instanceof FundusError) || error.code !== "secret_folder_grant_exists") throw error;
  }
}
