import { FundusError } from "@fundusstack/core";
import { Alert, AuthLayout, Button, Field, Input } from "@fundusstack/ui";
import { type ChangeEvent, type FormEvent, type ReactElement, useEffect, useState } from "react";
import type { SignInApi, SignInDocument } from "../services/signInApi.ts";
import { hasSavedSignIn } from "../services/signInHistory.ts";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import { SignInPage } from "./SignInPage.tsx";

export interface AcceptInvitationPageProps {
  readonly i18n: IHostI18n;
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
export function AcceptInvitationPage(props: AcceptInvitationPageProps): ReactElement {
  const { i18n, api, retryAfter, token, onComplete } = props;
  const [signIn, setSignIn] = useState<SignInDocument | undefined>(undefined);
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
  return <AcceptInvitationForm {...props} token={token} onSignIn={setSignIn} />;
}

/** The props of the form that accepts an invitation. */
interface AcceptInvitationFormProps extends AcceptInvitationPageProps {
  readonly token: string;
  /** The sign-in continues after accepting. */
  readonly onSignIn: (signIn: SignInDocument) => void;
}

/** The name others see, and the button that accepts the invitation with it. */
function AcceptInvitationForm(props: AcceptInvitationFormProps): ReactElement {
  const { i18n } = props;
  const [displayName, setDisplayName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [blockedFor, setBlockedFor] = useBlockedFor();
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (pending || blockedFor > 0 || displayName.trim() === "") return;
    void accept({ ...props, name: displayName.trim(), setPending, setError, setBlockedFor });
  };
  return (
    <AuthLayout
      data-page="accept-invitation"
      title={i18n.t("invitation.title")}
      description={i18n.t("invitation.description")}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error !== undefined && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
        <DisplayNameField i18n={i18n} value={displayName} disabled={pending} onChange={setDisplayName} />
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

/** The name others in the organization see. */
function DisplayNameField({
  i18n,
  value,
  disabled,
  onChange,
}: {
  readonly i18n: IHostI18n;
  readonly value: string;
  readonly disabled: boolean;
  readonly onChange: (value: string) => void;
}): ReactElement {
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => onChange(event.target.value);
  return (
    <Field label={i18n.t("invitation.displayName")} description={i18n.t("invitation.displayNameDescription")}>
      <Input
        name="display-name"
        autoComplete="name"
        maxLength={120}
        required
        size="lg"
        disabled={disabled}
        value={value}
        onChange={handleChange}
      />
    </Field>
  );
}

/** Seconds accepting stays off after a `429`, until `Retry-After`; `0` when it is on. */
function useBlockedFor(): readonly [number, (seconds: number) => void] {
  const [blockedFor, setBlockedFor] = useState(0);
  useEffect(() => {
    if (blockedFor === 0) return undefined;
    const timer = setTimeout(() => setBlockedFor(0), blockedFor * 1000);
    return () => clearTimeout(timer);
  }, [blockedFor]);
  return [blockedFor, setBlockedFor];
}

/** Accepts the invitation and goes on, or says why it failed. */
async function accept(
  input: AcceptInvitationFormProps & {
    readonly name: string;
    readonly setPending: (pending: boolean) => void;
    readonly setError: (error: string | undefined) => void;
    readonly setBlockedFor: (seconds: number) => void;
  },
): Promise<void> {
  const { i18n } = input;
  input.setPending(true);
  input.setError(undefined);
  try {
    const accepted = await input.api.acceptInvitation(input.token, input.name);
    if (accepted.data.attributes.status === "completed") input.onComplete();
    else input.onSignIn(accepted);
  } catch (failure) {
    input.setPending(false);
    if (failure instanceof FundusError && failure.status === 429) {
      input.setBlockedFor(input.retryAfter() ?? 30);
      input.setError(i18n.t("signIn.rateLimited"));
    } else if (failure instanceof FundusError && failure.status === 422) {
      input.setError(i18n.t("invitation.invalid"));
    } else input.setError(i18n.t("signIn.unavailable"));
  }
}
