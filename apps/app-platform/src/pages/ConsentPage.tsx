import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { Alert, AuthLayout, Button, DescriptionList, Heading, Spinner, Text } from "@fundusstack/ui";
import { useEffect, useState } from "react";
import {
  type Authorization,
  decideAuthorization,
  hostOf,
  readAuthorization,
} from "../auth/authorizationApi.ts";
import type { HostI18n } from "../services/createHostI18n.ts";

export interface ConsentPageProps {
  readonly i18n: HostI18n;
  readonly fetch: PlatformFetch;
  /** The `authorization` parameter of `/consent?authorization=<id>`. */
  readonly authorizationId: string | null;
  /** Sends the browser to the application. */
  readonly navigate: (url: string) => void;
}

type ConsentState =
  | { readonly kind: "loading" }
  | { readonly kind: "gone" }
  | { readonly kind: "decided" }
  | { readonly kind: "ready"; readonly authorization: Authorization }
  | { readonly kind: "leaving"; readonly authorization: Authorization };

/**
 * The consent screen (`/consent?authorization=<id>`, ADR G-0012 §7.5): the
 * application, the product it wants to act in as the user and the claims
 * it asks for, with the host it returns to, so look-alike names can be
 * told apart. Approving is remembered per user, application and product
 * until the user revokes it under "My applications"; both answers go back
 * to the application.
 */
export function ConsentPage({ i18n, fetch, authorizationId, navigate }: ConsentPageProps) {
  const [state, setState] = useState<ConsentState>({ kind: "loading" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const missing = authorizationId === null || authorizationId === "";
  useEffect(() => {
    if (authorizationId === null || authorizationId === "") return;
    let current = true;
    readAuthorization(fetch, authorizationId).then(
      (authorization) => {
        if (!current) return;
        setState(authorization.status === "pending" ? { kind: "ready", authorization } : { kind: "decided" });
      },
      (failure: unknown) => {
        if (!current) return;
        // 401 and 404 alike: expired, of another session, or unknown.
        if (failure instanceof FundusError && (failure.status === 401 || failure.status === 404)) {
          setState({ kind: "gone" });
        } else setError(i18n.t("consent.loadFailed"));
      },
    );
    return () => {
      current = false;
    };
  }, [authorizationId, fetch, i18n]);

  if (missing || state.kind === "gone" || state.kind === "decided") {
    return (
      <AuthLayout
        title={i18n.t(state.kind === "decided" ? "consent.decidedTitle" : "consent.goneTitle")}
        description={i18n.t("consent.startAgain")}
      />
    );
  }
  if (state.kind === "loading") {
    return (
      <AuthLayout title={i18n.t("consent.loading")}>
        {error === undefined ? (
          <div className="flex justify-center">
            <Spinner label={i18n.t("consent.loading")} />
          </div>
        ) : (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
      </AuthLayout>
    );
  }

  const { authorization } = state;
  const client = authorization.clientName;
  const product =
    authorization.product === null ? null : (authorization.productName ?? authorization.product);
  const decide = async (approved: boolean) => {
    setPending(true);
    setError(undefined);
    try {
      const redirectUri = await decideAuthorization(fetch, {
        id: authorization.id,
        approved,
        expected: authorization.redirectUri,
      });
      setState({ kind: "leaving", authorization });
      navigate(redirectUri);
    } catch (failure) {
      setPending(false);
      if (failure instanceof FundusError && (failure.status === 401 || failure.status === 404)) {
        setState({ kind: "gone" });
      } else if (failure instanceof FundusError && failure.status === 409) {
        setState({ kind: "decided" });
      } else setError(i18n.t("consent.decideFailed"));
    }
  };
  const shared = authorization.claims.map((claim) => i18n.t(`consent.claims.${claim}`));
  const details = [
    { key: "application", term: i18n.t("consent.application"), details: client },
    ...(product === null ? [] : [{ key: "product", term: i18n.t("consent.product"), details: product }]),
    {
      key: "returnsTo",
      term: i18n.t("consent.returnsTo"),
      details: <span className="font-mono break-all">{hostOf(authorization.redirectUri)}</span>,
    },
    ...(authorization.clientUri === null
      ? []
      : [
          {
            key: "website",
            term: i18n.t("consent.website"),
            details: <span className="font-mono break-all">{hostOf(authorization.clientUri)}</span>,
          },
        ]),
  ];

  return (
    <AuthLayout
      data-page="consent"
      title={
        product === null
          ? i18n.t("consent.titleSignIn", { client })
          : i18n.t("consent.titleProduct", { client, product })
      }
      description={
        product === null
          ? i18n.t("consent.descriptionSignIn", { client })
          : i18n.t("consent.descriptionProduct", { client, product })
      }
    >
      <div className="flex flex-col gap-4">
        {error !== undefined && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
        <DescriptionList items={details} />
        {shared.length > 0 && (
          <div className="flex flex-col gap-1">
            <Heading level={2} size="sm">
              {i18n.t("consent.shares", { client })}
            </Heading>
            <ul className="list-disc ps-5 text-sm text-fg-muted">
              {shared.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        )}
        <Alert tone="info">{i18n.t("consent.trust")}</Alert>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button className="flex-1" size="lg" disabled={pending} onClick={() => void decide(false)}>
            {i18n.t("consent.deny")}
          </Button>
          <Button
            className="flex-1"
            size="lg"
            variant="primary"
            isLoading={pending}
            disabled={pending}
            onClick={() => void decide(true)}
          >
            {i18n.t("consent.allow")}
          </Button>
        </div>
        <Text size="sm" tone="muted" className="text-center">
          {i18n.t("consent.revokeHint")}
        </Text>
        {state.kind === "leaving" && (
          <output className="sr-only">{i18n.t("consent.leaving", { client })}</output>
        )}
      </div>
    </AuthLayout>
  );
}
