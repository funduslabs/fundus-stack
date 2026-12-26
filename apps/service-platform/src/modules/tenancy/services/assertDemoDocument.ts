import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { isExampleAddress } from "../../../services/isExampleAddress.ts";
import type { IDemoTenantsUpdateDocument } from "../interfaces/IDemoTenantsUpdateDocument.ts";

/**
 * Refuses (`422` with `source.pointer`) an update of a demo whose attributes
 * do not fit together, whatever the demo is: `phase: handed_over` needs
 * `owner` and `expiresAt`, only it has an `owner`, whose address must be
 * real, and `status` does not change together with `phase`.
 *
 * @param attributes - The attributes of the update document.
 * @returns Nothing, or the `422`.
 */
export function assertDemoDocument(
  attributes: IDemoTenantsUpdateDocument["data"]["attributes"],
): IResult<void, IRequestError> {
  const { status, phase, owner, expiresAt } = attributes;
  if (phase !== undefined && status !== undefined) {
    return invalid("status", "status and phase change one after the other.");
  }
  if (phase !== "handed_over") {
    return owner === undefined ? ok(undefined) : invalid("owner", "Only phase handed_over has an owner.");
  }
  if (owner === undefined) return invalid("owner", "phase handed_over needs the owner.");
  if (expiresAt === undefined) return invalid("expiresAt", "phase handed_over needs expiresAt.");
  if (isExampleAddress(owner.email)) {
    return invalid("owner/email", "The owner needs a real address; this one is reserved for examples.");
  }
  return ok(undefined);
}

/** The `422` of one attribute. */
function invalid(attribute: string, detail: string): IResult<never, IRequestError> {
  return err({
    code: "validation_failed",
    detail,
    source: { pointer: `/data/attributes/${attribute}` },
  });
}
