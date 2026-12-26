import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IAuthenticatorAppsNotesProps } from "../interfaces/IAuthenticatorAppsNotesProps.ts";

/**
 * What the user should know about their authenticator apps: that the
 * identity provider asks for the second factor after single sign-on, why
 * the last app stays, and why no other app can be added yet.
 *
 * @param props See {@link IAuthenticatorAppsNotesProps}.
 * @returns The notes that apply, if any.
 */
export function AuthenticatorAppsNotes(props: IAuthenticatorAppsNotesProps): JSX.Element {
  const t = useIdentityText();
  return (
    <>
      {props.isSso && <Alert tone="info">{t("appsSso")}</Alert>}
      {props.isBreakGlass && <Alert tone="info">{t("appsBreakGlass")}</Alert>}
      {!props.isBreakGlass && props.isOrganizationRequired && <Alert tone="info">{t("appsRequired")}</Alert>}
      {props.hasPending && <Alert tone="warning">{t("appsPendingHint")}</Alert>}
    </>
  );
}
