import type { ConsentChangeInput } from "../interfaces/ConsentChangeInput.ts";

/**
 * Which event a decision emits: `authorized_application.created` for the
 * user's first consent to the application, `authorized_application.updated`
 * when products or claims were added, none when nothing changed.
 */
export function consentEventOf(input: ConsentChangeInput): string | undefined {
  if (input.before.length === 0) return "authorized_application.created";
  return describe(input.before) === describe(input.after) ? undefined : "authorized_application.updated";
}

/** The consents as comparable text: product and claims of each. */
function describe(consents: ConsentChangeInput["before"]): string {
  return consents
    .map((consent) => `${consent.product ?? ""}:${consent.claims.join(" ")}`)
    .toSorted()
    .join(",");
}
