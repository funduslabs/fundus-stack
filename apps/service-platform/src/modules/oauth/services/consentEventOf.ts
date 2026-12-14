import type { ConsentChangeInput } from "../interfaces/ConsentChangeInput.ts";

/**
 * Which event a decision emits: `platform.authorized_application.created` for the
 * user's first consent to the application, `platform.authorized_application.updated`
 * when products or claims were added, none when nothing changed.
 */
export function consentEventOf(input: ConsentChangeInput): `platform.${string}` | undefined {
  if (input.before.length === 0) return "platform.authorized_application.created";
  return describe(input.before) === describe(input.after)
    ? undefined
    : "platform.authorized_application.updated";
}

/** The consents as comparable text: product and claims of each. */
function describe(consents: ConsentChangeInput["before"]): string {
  return consents
    .map((consent) => `${consent.product ?? ""}:${consent.claims.join(" ")}`)
    .toSorted()
    .join(",");
}
