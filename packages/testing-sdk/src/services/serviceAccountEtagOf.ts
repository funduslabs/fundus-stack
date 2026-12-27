import { createHash } from "node:crypto";
import type { IFakeServiceAccount } from "../interfaces/IFakeServiceAccount.ts";

/**
 * The strong `ETag` of a service account, which changes with its owner.
 *
 * @param serviceAccount - The service account.
 * @returns The quoted ETag.
 */
export function serviceAccountEtagOf(serviceAccount: IFakeServiceAccount): string {
  const content = JSON.stringify([serviceAccount.id, serviceAccount.name, serviceAccount.ownerId]);
  return `"${createHash("sha256").update(content).digest("base64url")}"`;
}
