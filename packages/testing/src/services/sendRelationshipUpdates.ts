import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { sendJson } from "./sendJson.ts";

/** Answers `201` with the resource of the batch and the ZedToken of the write. */
export function sendRelationshipUpdates(
  input: FakeRequest,
  written: { readonly id: string; readonly zedToken: string },
): void {
  sendJson(input.response, {
    status: 201,
    headers: { "fundus-zedtoken": written.zedToken },
    body: { data: { type: "relationship-updates", id: written.id } },
  });
}
