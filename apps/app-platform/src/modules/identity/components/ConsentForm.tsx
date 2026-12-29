import { Alert, AuthLayout, DescriptionList, Text } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IConsentFormProps } from "../interfaces/IConsentFormProps.ts";
import { consentDetailsOf } from "../services/consentDetailsOf.tsx";
import { productNameOf } from "../services/productNameOf.ts";
import { ConsentActions } from "./ConsentActions.tsx";
import { ConsentClaims } from "./ConsentClaims.tsx";

/**
 * What the application asks for, and the buttons that allow or deny it.
 *
 * @param props See {@link IConsentFormProps}.
 * @returns The screen.
 */
export function ConsentForm(props: IConsentFormProps): JSX.Element {
  const { language, authorization, isLeaving, isBusy, error, onDecide } = props;
  const t = useAuthText(language);
  const client = authorization.clientName;
  const product = productNameOf(authorization);
  const isSignIn = product === null;
  const values = isSignIn ? { client } : { client, product };
  return (
    <AuthLayout
      data-page="consent"
      title={t(isSignIn ? "consentTitleSignIn" : "consentTitleProduct", values)}
      description={t(isSignIn ? "consentDescriptionSignIn" : "consentDescriptionProduct", values)}
    >
      <div className="flex flex-col gap-4">
        {error !== undefined && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
        <DescriptionList items={consentDetailsOf(t, authorization)} />
        <ConsentClaims language={language} authorization={authorization} />
        <Alert tone="info">{t.fixed("consentTrust")}</Alert>
        <ConsentActions language={language} isBusy={isBusy} onDecide={onDecide} />
        <Text size="sm" tone="muted" className="text-center">
          {t.fixed("consentRevokeHint")}
        </Text>
        {isLeaving && <output className="sr-only">{t("consentLeaving", { client })}</output>}
      </div>
    </AuthLayout>
  );
}
