import { FundusError } from "@fundusstack/core";
import { Alert, AuthLayout, Button, Field, Input } from "@fundusstack/ui";
import { type FormEvent, useEffect, useState } from "react";
import type { SignInApi, SignInDocument } from "../auth/signInApi.ts";
import { hasSavedSignIn } from "../auth/useSignInFlow.ts";
import type { HostI18n } from "../services/createHostI18n.ts";
import { SignInPage } from "./SignInPage.tsx";

export interface AcceptInvitationPageProps {
  readonly i18n: HostI18n;
  readonly api: SignInApi;
  readonly retryAfter: () => number | undefined;
  /** The token of the invitation link's fragment; `undefined` without one. */
  readonly token: string | undefined;
  /** Leaves for the console once the session exists. */
  readonly onComplete: () => void;
}

/**
 * Accepting an invitation (`/invitations/accept#token=…`, ADR G-0012 §3.3):
 * the user gives the name others see and accepts. The link proved the
 * address, so no email code follows; when the organization requires MFA,
 * the sign-in continues with the enrolment of an authenticator app. The
 * token stays in the fragment and in memory: it never reaches a server
 * log or the URL of a request.
 */
export function AcceptInvitationPage({
  i18n,
  api,
  retryAfter,
  token,
  onComplete,
}: AcceptInvitationPageProps) {
  const [displayName, setDisplayName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [signIn, setSignIn] = useState<SignInDocument | undefined>(undefined);
  // After a `429`, accepting stays off until `Retry-After`.
  const [blockedFor, setBlockedFor] = useState(0);
  useEffect(() => {
    if (blockedFor === 0) return;
    const timer = setTimeout(() => setBlockedFor(0), blockedFor * 1000);
    return () => clearTimeout(timer);
  }, [blockedFor]);

  if (signIn !== undefined) {
    return (
      <SignInPage i18n={i18n} api={api} retryAfter={retryAfter} initial={signIn} onComplete={onComplete} />
    );
  }
  // A reload during the MFA enrolment: the token is gone, the sign-in resumes.
  if (token === undefined && hasSavedSignIn()) {
    return <SignInPage i18n={i18n} api={api} retryAfter={retryAfter} onComplete={onComplete} />;
  }
  if (token === undefined) {
    return (
      <AuthLayout
        title={i18n.t("invitation.incompleteTitle")}
        description={i18n.t("invitation.incompleteDescription")}
      />
    );
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = displayName.trim();
    if (pending || blockedFor > 0 || name === "") return;
    setPending(true);
    setError(undefined);
    try {
      const accepted = await api.acceptInvitation(token, name);
      if (accepted.data.attributes.status === "completed") onComplete();
      else setSignIn(accepted);
    } catch (failure) {
      setPending(false);
      if (failure instanceof FundusError && failure.status === 429) {
        setBlockedFor(retryAfter() ?? 30);
        setError(i18n.t("signIn.rateLimited"));
      } else if (failure instanceof FundusError && failure.status === 422)
        setError(i18n.t("invitation.invalid"));
      else setError(i18n.t("signIn.unavailable"));
    }
  };

  return (
    <AuthLayout
      data-page="accept-invitation"
      title={i18n.t("invitation.title")}
      description={i18n.t("invitation.description")}
    >
      <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        {error !== undefined && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
        <Field
          label={i18n.t("invitation.displayName")}
          description={i18n.t("invitation.displayNameDescription")}
        >
          <Input
            name="display-name"
            autoComplete="name"
            maxLength={120}
            required
            size="lg"
            disabled={pending}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
        </Field>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={displayName.trim() === "" || blockedFor > 0}
          isLoading={pending}
        >
          {i18n.t("invitation.accept")}
        </Button>
      </form>
    </AuthLayout>
  );
}
