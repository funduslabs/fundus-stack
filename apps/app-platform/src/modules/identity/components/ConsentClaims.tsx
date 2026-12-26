import { Heading } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { CONSENT_CLAIM_TEXTS } from "../constants/CONSENT_CLAIM_TEXTS.ts";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IConsentClaimsProps } from "../interfaces/IConsentClaimsProps.ts";

/**
 * The identity claims the application receives; nothing when it asks for none.
 *
 * @param props See {@link IConsentClaimsProps}.
 * @returns The list of claims, or `null`.
 */
export function ConsentClaims({ language, authorization }: IConsentClaimsProps): JSX.Element | null {
  const t = useAuthText(language);
  const shared = authorization.claims.map((claim) => t(CONSENT_CLAIM_TEXTS[claim]));
  if (shared.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <Heading level={2} size="sm">
        {t("consentShares", { client: authorization.clientName })}
      </Heading>
      <ul className="list-disc ps-5 text-sm text-fg-muted">
        {shared.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </div>
  );
}
