import type { JSX } from "react";
import type { ISignInPageProps } from "../interfaces/ISignInPageProps.ts";
import { SignInScreen } from "./SignInScreen.tsx";

/**
 * The platform's sign-in (`/sign-in?returnTo=…`, ADR G-0012 §3.3, ADR 0014):
 * the `LoginScreen` of `@fundusstack/ui` with the email, the 6-digit code,
 * the authenticator code or its first enrolment and the recovery codes,
 * then back to the return target. It never says whether an address
 * exists.
 *
 * @param props See {@link ISignInPageProps}.
 * @returns The page.
 */
export function SignInPage(props: ISignInPageProps): JSX.Element {
  return <SignInScreen {...props} />;
}
