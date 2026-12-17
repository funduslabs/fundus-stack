import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { Alert, AuthLayout, Spinner } from "@fundusstack/ui";
import { type ReactElement, useEffect, useState } from "react";
import { type Authorization, decideAuthorization, readAuthorization } from "../services/authorizationApi.ts";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import { ConsentForm } from "./ConsentForm.tsx";

export interface ConsentPageProps {
  readonly i18n: IHostI18n;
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
export function ConsentPage({ i18n, fetch, authorizationId, navigate }: ConsentPageProps): ReactElement {
  const [state, setState] = useState<ConsentState>({ kind: "loading" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  useEffect(
    () => readConsent({ fetch, authorizationId, i18n, setState, setError }),
    [authorizationId, fetch, i18n],
  );
  if (
    authorizationId === null ||
    authorizationId === "" ||
    state.kind === "gone" ||
    state.kind === "decided"
  ) {
    return <ConsentNotice i18n={i18n} decided={state.kind === "decided"} />;
  }
  if (state.kind === "loading") return <ConsentLoading i18n={i18n} error={error} />;
  const { authorization } = state;
  const handleDecide = (approved: boolean): Promise<void> =>
    decide({ fetch, authorization, approved, navigate, i18n, setState, setError, setPending });
  return (
    <ConsentForm
      i18n={i18n}
      authorization={authorization}
      leaving={state.kind === "leaving"}
      pending={pending}
      error={error}
      onDecide={handleDecide}
    />
  );
}

/** What reading and deciding the authorization change. */
interface ConsentUpdate {
  readonly i18n: IHostI18n;
  readonly setState: (state: ConsentState) => void;
  readonly setError: (error: string | undefined) => void;
}

/** Reads the authorization of the address; answers how to stop caring for the answer. */
function readConsent(
  input: ConsentUpdate & { readonly fetch: PlatformFetch; readonly authorizationId: string | null },
): (() => void) | undefined {
  const { authorizationId, i18n, setState, setError } = input;
  if (authorizationId === null || authorizationId === "") return undefined;
  let current = true;
  readAuthorization(input.fetch, authorizationId).then(
    (authorization) => {
      if (!current) return;
      setState(authorization.status === "pending" ? { kind: "ready", authorization } : { kind: "decided" });
    },
    (failure: unknown) => {
      if (!current) return;
      // 401 and 404 alike: expired, of another session, or unknown.
      if (isGone(failure)) setState({ kind: "gone" });
      else setError(i18n.t("consent.loadFailed"));
    },
  );
  return () => {
    current = false;
  };
}

/** Approves or denies the authorization, then leaves for the application. */
async function decide(
  input: ConsentUpdate & {
    readonly fetch: PlatformFetch;
    readonly authorization: Authorization;
    readonly approved: boolean;
    readonly navigate: (url: string) => void;
    readonly setPending: (pending: boolean) => void;
  },
): Promise<void> {
  const { authorization } = input;
  input.setPending(true);
  input.setError(undefined);
  try {
    const redirectUri = await decideAuthorization(input.fetch, {
      id: authorization.id,
      approved: input.approved,
      expected: authorization.redirectUri,
    });
    input.setState({ kind: "leaving", authorization });
    input.navigate(redirectUri);
  } catch (failure) {
    input.setPending(false);
    decisionFailed({ ...input, failure });
  }
}

/** Shows why a decision failed. */
function decisionFailed(input: ConsentUpdate & { readonly failure: unknown }): void {
  const { failure } = input;
  if (isGone(failure)) input.setState({ kind: "gone" });
  else if (failure instanceof FundusError && failure.status === 409) input.setState({ kind: "decided" });
  else input.setError(input.i18n.t("consent.decideFailed"));
}

/** Whether the authorization is gone: expired, of another session, or unknown. */
function isGone(failure: unknown): boolean {
  return failure instanceof FundusError && (failure.status === 401 || failure.status === 404);
}

/** The authorization is gone or was answered: start again from the application. */
function ConsentNotice({
  i18n,
  decided,
}: {
  readonly i18n: IHostI18n;
  readonly decided: boolean;
}): ReactElement {
  return (
    <AuthLayout
      title={i18n.t(decided ? "consent.decidedTitle" : "consent.goneTitle")}
      description={i18n.t("consent.startAgain")}
    />
  );
}

/** The authorization while it loads, or why it could not be loaded. */
function ConsentLoading({
  i18n,
  error,
}: {
  readonly i18n: IHostI18n;
  readonly error: string | undefined;
}): ReactElement {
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
