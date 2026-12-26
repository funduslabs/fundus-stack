import type { IServerApplication } from "../../http/interfaces/IServerApplication.ts";
import { createSystemResponse } from "./createSystemResponse.ts";

/**
 * `GET /api/<slug>/v<N>/version`: name and version of the running build
 * and the API versions it serves, as the JSON:API resource `versions`
 * whose `id` is the name of the build.
 *
 * @param context - The application context, whose `build` names the running build.
 * @returns The `200` response with the version document.
 */
export async function handleVersion(context: Pick<IServerApplication, "build">): Promise<Response> {
  const { name, version, apiVersions } = context.build;
  return createSystemResponse({
    status: 200,
    body: { data: { type: "versions", id: name, attributes: { name, version, apiVersions } } },
  });
}
