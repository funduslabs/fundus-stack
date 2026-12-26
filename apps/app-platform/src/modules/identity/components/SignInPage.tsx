import type { JSX } from "react";
import type { ISignInPageProps } from "../interfaces/ISignInPageProps.ts";
import { AuthQueryProvider } from "../providers/AuthQueryProvider.tsx";
import { SignInScreen } from "./SignInScreen.tsx";

/**
 * The platform's sign-in (`/sign-in?returnTo=…`):
 * the `LoginScreen` of `@fundusstack/module-sdk/components` with the organization's identity
 * providers, the email, the 6-digit code,
 * the authenticator code or its first enrolment and the recovery codes,
 * then back to the return target. It never says whether an address
 * exists. It runs without the console, with a query client of its own.
 *
 * @param props See {@link ISignInPageProps}.
 * @returns The page.
 */
export function SignInPage(props: ISignInPageProps): JSX.Element {
  return (
    <AuthQueryProvider>
      <SignInScreen {...props} />
    </AuthQueryProvider>
  );
}
