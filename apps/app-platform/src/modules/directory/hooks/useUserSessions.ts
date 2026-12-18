import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useCollection } from "../../../hooks/useCollection.ts";
import type { IReadCollection } from "../../../interfaces/IReadCollection.ts";
import type { IUserSessionAttributes } from "../interfaces/IUserSessionAttributes.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";

/**
 * A user's browser sessions, the most recently active first
 * (`GET /organization/users/{userId}/sessions`).
 *
 * @param userId The user's id.
 * @returns The infinite query of the sessions.
 */
export function useUserSessions(
  userId: string,
): UseInfiniteQueryResult<InfiniteData<IReadCollection<IUserSessionAttributes>, string>> {
  return useCollection<IUserSessionAttributes>(
    ["users", userId, "sessions"],
    `${userApiPathOf(userId)}/sessions?sort=-lastActiveAt`,
  );
}
