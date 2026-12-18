import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useCollection } from "../../../hooks/useCollection.ts";
import type { IReadCollection } from "../../../interfaces/IReadCollection.ts";
import type { IMfaFactorAttributes } from "../interfaces/IMfaFactorAttributes.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";

/**
 * A user's authenticator apps (`GET /organization/users/{userId}/mfa-factors`).
 *
 * @param userId The user's id.
 * @returns The infinite query of the apps.
 */
export function useUserMfaFactors(
  userId: string,
): UseInfiniteQueryResult<InfiniteData<IReadCollection<IMfaFactorAttributes>, string>> {
  return useCollection<IMfaFactorAttributes>(
    ["users", userId, "mfa"],
    `${userApiPathOf(userId)}/mfa-factors`,
  );
}
