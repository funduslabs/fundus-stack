import { Alert, AuthLayout, Button, DescriptionList, Heading, Text } from "@fundusstack/ui";
import type { ReactElement, ReactNode } from "react";
import { type Authorization, hostOf } from "../services/authorizationApi.ts";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";

/** The props of the consent form. */
export interface ConsentFormProps {
  readonly i18n: IHostI18n;
  readonly authorization: Authorization;
  /** The browser is on its way back to the application. */
  readonly leaving: boolean;
  readonly pending: boolean;
  readonly error: string | undefined;
  readonly onDecide: (approved: boolean) => Promise<void>;
}

/** What the application asks for, and the buttons to allow or deny it. */
export function ConsentForm({
  i18n,
  authorization,
  leaving,
  pending,
  error,
  onDecide,
}: ConsentFormProps): ReactElement {
  const client = authorization.clientName;
  const product = productOf(authorization);
  const values = product === null ? { client } : { client, product };
  return (
    <AuthLayout
      data-page="consent"
      title={i18n.t(product === null ? "consent.titleSignIn" : "consent.titleProduct", values)}
      description={i18n.t(
        product === null ? "consent.descriptionSignIn" : "consent.descriptionProduct",
        values,
      )}
    >
      <div className="flex flex-col gap-4">
        {error !== undefined && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
        <DescriptionList items={detailsOf(i18n, authorization)} />
        <ConsentClaims i18n={i18n} authorization={authorization} />
        <Alert tone="info">{i18n.t("consent.trust")}</Alert>
        <ConsentActions i18n={i18n} pending={pending} onDecide={onDecide} />
        <Text size="sm" tone="muted" className="text-center">
          {i18n.t("consent.revokeHint")}
        </Text>
        {leaving && <output className="sr-only">{i18n.t("consent.leaving", { client })}</output>}
      </div>
    </AuthLayout>
  );
}

/** The product the application wants to act in, by name; `null` for sign-in only. */
function productOf(authorization: Authorization): string | null {
  return authorization.product === null ? null : (authorization.productName ?? authorization.product);
}

/** The application, product, callback host and website of an authorization. */
function detailsOf(
  i18n: IHostI18n,
  authorization: Authorization,
): { key: string; term: string; details: ReactNode }[] {
  const product = productOf(authorization);
  const { clientUri } = authorization;
  return [
    { key: "application", term: i18n.t("consent.application"), details: authorization.clientName },
    ...(product === null ? [] : [{ key: "product", term: i18n.t("consent.product"), details: product }]),
    {
      key: "returnsTo",
      term: i18n.t("consent.returnsTo"),
      details: <span className="font-mono break-all">{hostOf(authorization.redirectUri)}</span>,
    },
    ...(clientUri === null
      ? []
      : [
          {
            key: "website",
            term: i18n.t("consent.website"),
            details: <span className="font-mono break-all">{hostOf(clientUri)}</span>,
          },
        ]),
  ];
}

/** The identity claims the application receives. */
function ConsentClaims({
  i18n,
  authorization,
}: {
  readonly i18n: IHostI18n;
  readonly authorization: Authorization;
}): ReactElement | null {
  const shared = authorization.claims.map((claim) => i18n.t(`consent.claims.${claim}`));
  if (shared.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <Heading level={2} size="sm">
        {i18n.t("consent.shares", { client: authorization.clientName })}
      </Heading>
      <ul className="list-disc ps-5 text-sm text-fg-muted">
        {shared.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </div>
  );
}

/** Deny and allow. */
function ConsentActions({
  i18n,
  pending,
  onDecide,
}: {
  readonly i18n: IHostI18n;
  readonly pending: boolean;
  readonly onDecide: (approved: boolean) => Promise<void>;
}): ReactElement {
  const handleDeny = (): void => void onDecide(false);
  const handleAllow = (): void => void onDecide(true);
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button className="flex-1" size="lg" disabled={pending} onClick={handleDeny}>
        {i18n.t("consent.deny")}
      </Button>
      <Button
        className="flex-1"
        size="lg"
        variant="primary"
        isLoading={pending}
        disabled={pending}
        onClick={handleAllow}
      >
        {i18n.t("consent.allow")}
      </Button>
    </div>
  );
}
