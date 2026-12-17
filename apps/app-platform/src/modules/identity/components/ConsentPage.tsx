import type { JSX } from "react";
import type { IConsentPageProps } from "../interfaces/IConsentPageProps.ts";
import { AuthQueryProvider } from "../providers/AuthQueryProvider.tsx";
import { ConsentScreen } from "./ConsentScreen.tsx";

/**
 * The consent screen (`/consent?authorization=<id>`, ADR G-0012 §7.5): the
 * application, the product it wants to act in as the user and the claims
 * it asks for, with the host it returns to, so look-alike names can be
 * told apart. Approving is remembered per user, application and product
 * until the user revokes it under "My applications"; both answers go back
 * to the application. It runs without the console, with a query client of
 * its own.
 *
 * @param props See {@link IConsentPageProps}.
 * @returns The page.
 */
export function ConsentPage(props: IConsentPageProps): JSX.Element {
  return (
    <AuthQueryProvider>
      <ConsentScreen {...props} />
    </AuthQueryProvider>
  );
}
