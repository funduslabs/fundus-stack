import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { sendJson } from "./sendJson.ts";

/**
 * Answers `201` with the resource of the batch and the ZedToken of the write.
 *
 * @param input - The request whose response is written.
 * @param written - The batch's ID and the ZedToken SpiceDB returned for the write.
 */
export function sendRelationshipUpdates(
  input: IFakeRequest,
  written: { readonly id: string; readonly zedToken: string },
): void {
  sendJson(input.response, {
    status: 201,
    headers: { "fundus-zedtoken": written.zedToken },
    body: { data: { type: "relationship-updates", id: written.id } },
  });
}
