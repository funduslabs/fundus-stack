import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { ConsentRow } from "../interfaces/ConsentRow.ts";

/**
 * Groups a user's consents by application: one authorisation per
 * application with its sign-in consent and its product consents, first
 * consent and last use.
 */
export function toAuthorizedApplications(
  userId: string,
  rows: readonly ConsentRow[],
): AuthorizedApplication[] {
  const byApplication = new Map<string, ConsentRow[]>();
  for (const row of rows) {
    byApplication.set(row.application.id, [...(byApplication.get(row.application.id) ?? []), row]);
  }
  return [...byApplication.values()].map((group) => {
    const consents = group.map((row) => row.consent);
    const used = consents.flatMap((consent) =>
      consent.lastUsedAt === null ? [] : [consent.lastUsedAt.getTime()],
    );
    const signIn = consents.find((consent) => consent.product === null);
    return {
      userId,
      application: (group[0] as ConsentRow).application,
      ...(signIn === undefined ? {} : { signIn }),
      access: consents.filter((consent) => consent.product !== null),
      authorizedAt: new Date(Math.min(...consents.map((consent) => consent.authorizedAt.getTime()))),
      lastUsedAt: used.length === 0 ? null : new Date(Math.max(...used)),
    };
  });
}
