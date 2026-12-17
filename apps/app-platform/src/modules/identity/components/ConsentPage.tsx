import { attempt } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { type JSX, useEffect, useState } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IAuthorization } from "../interfaces/IAuthorization.ts";
import type { IConsentPageProps } from "../interfaces/IConsentPageProps.ts";
import { decideAuthorization } from "../services/decideAuthorization.ts";
import { hasStatus } from "../services/hasStatus.ts";
import { readAuthorization } from "../services/readAuthorization.ts";
import { AuthLoading } from "./AuthLoading.tsx";
import { ConsentForm } from "./ConsentForm.tsx";
import { ConsentNotice } from "./ConsentNotice.tsx";

/**
 * The consent screen (`/consent?authorization=<id>`, ADR G-0012 §7.5): the
 * application, the product it wants to act in as the user and the claims
 * it asks for, with the host it returns to, so look-alike names can be
 * told apart. Approving is remembered per user, application and product
 * until the user revokes it under "My applications"; both answers go back
 * to the application. `401` and `404` alike mean the authorization is
 * gone: expired, of another session, or unknown.
 *
 * @param props See {@link IConsentPageProps}.
 * @returns The page.
 */
export function ConsentPage({ i18n, fetch, authorizationId, navigate }: IConsentPageProps): JSX.Element {
  const t = useAuthText(i18n.language);
  const [authorization, failure, setFailure] = useReadAuthorization(fetch, authorizationId);
  const [isBusy, setIsBusy] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  if (authorizationId === null || authorizationId === "" || hasStatus(failure, 401, 404, 409)) {
    return <ConsentNotice language={i18n.language} isDecided={hasStatus(failure, 409)} />;
  }
  if (authorization === undefined) {
    const loadError = failure === undefined ? {} : { error: t("consentLoadFailed") };
    return <AuthLoading label={t("consentLoading")} {...loadError} />;
  }
  if (authorization.status !== "pending") return <ConsentNotice language={i18n.language} isDecided />;
  async function decide(current: IAuthorization, isApproved: boolean): Promise<void> {
    setIsBusy(true);
    setError(undefined);
    const decided = await attempt(() => decideAuthorization(fetch, { authorization: current, isApproved }));
    if (decided.isOk && decided.value !== undefined) {
      setIsLeaving(true);
      return navigate(decided.value);
    }
    setIsBusy(false);
    if (!decided.isOk && hasStatus(decided.error, 401, 404, 409)) return setFailure(decided.error);
    return setError(t("consentDecideFailed"));
  }
  function handleDecide(isApproved: boolean): void {
    if (authorization !== undefined) void decide(authorization, isApproved);
  }
  return (
    <ConsentForm
      language={i18n.language}
      authorization={authorization}
      isLeaving={isLeaving}
      isBusy={isBusy}
      error={error}
      onDecide={handleDecide}
    />
  );
}

/**
 * Reads the authorization of the address once.
 *
 * @param fetch The platform's `fetch`.
 * @param authorizationId The `authorization` parameter of the address.
 * @returns The authorization, why it could not be read, and how to record a later failure.
 */
function useReadAuthorization(
  fetch: PlatformFetch,
  authorizationId: string | null,
): readonly [IAuthorization | undefined, unknown, (failure: unknown) => void] {
  const [authorization, setAuthorization] = useState<IAuthorization | undefined>(undefined);
  const [failure, setFailure] = useState<unknown>(undefined);
  useEffect(() => {
    if (authorizationId === null || authorizationId === "") return undefined;
    let isCurrent = true;
    void attempt(() => readAuthorization(fetch, authorizationId)).then((read) => {
      if (!isCurrent) return;
      if (read.isOk && read.value !== undefined) setAuthorization(read.value);
      else setFailure(read.isOk ? new Error("The authorization has no document.") : read.error);
    });
    return () => {
      isCurrent = false;
    };
  }, [authorizationId, fetch]);
  return [authorization, failure, setFailure];
}
