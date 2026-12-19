import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import type { IConsentRow } from "../interfaces/IConsentRow.ts";

/**
 * Groups a user's consents by application: one authorisation per
 * application with its sign-in consent and its product consents, first
 * consent and last use.
 *
 * @param userId - The user the consents belong to, copied into every authorisation.
 * @param rows - The user's consents, each with its application.
 * @returns One authorisation per application.
 */
export function toAuthorizedApplications(
  userId: string,
  rows: readonly IConsentRow[],
): IAuthorizedApplication[] {
  const byApplication = new Map<string, IConsentRow[]>();
  for (const row of rows) {
    byApplication.set(row.application.id, [...(byApplication.get(row.application.id) ?? []), row]);
  }
  return [...byApplication.values()].flatMap((group) => {
    const [first] = group;
    if (first === undefined) return [];
    const consents = group.map((row) => row.consent);
    const used = consents.flatMap((consent) =>
      consent.lastUsedAt === null ? [] : [consent.lastUsedAt.getTime()],
    );
    const signIn = consents.find((consent) => consent.product === null);
    return {
      userId,
      application: first.application,
      ...(signIn === undefined ? {} : { signIn }),
      access: consents.filter((consent) => consent.product !== null),
      authorizedAt: new Date(Math.min(...consents.map((consent) => consent.authorizedAt.getTime()))),
      lastUsedAt: used.length === 0 ? null : new Date(Math.max(...used)),
    } satisfies IAuthorizedApplication;
  });
}
