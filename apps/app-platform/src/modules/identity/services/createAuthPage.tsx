import { UiTranslationProvider } from "@fundusstack/ui";
import type { ReactElement } from "react";
import { AcceptInvitationPage } from "../components/AcceptInvitationPage.tsx";
import { ConsentPage } from "../components/ConsentPage.tsx";
import { SignInPage } from "../components/SignInPage.tsx";
import { AUTH_PAGE_TITLES } from "../constants/AUTH_PAGE_TITLES.ts";
import type { ICreateAuthPageArgs } from "../interfaces/ICreateAuthPageArgs.ts";
import type { ICreatedAuthPage } from "../interfaces/ICreatedAuthPage.ts";
import { createAuthFetch } from "./createAuthFetch.ts";
import { createIdentityTranslate } from "./createIdentityTranslate.ts";
import { createSignInApi } from "./createSignInApi.ts";
import { invitationTokenOf } from "./invitationTokenOf.ts";
import { returnTargetOf } from "./returnTargetOf.ts";

/**
 * A screen without the console and its document title, built from the
 * address's query and fragment; `renderAuthPage` renders it, stories render
 * it at any address.
 *
 * @param args The screen, its language, the address's query and fragment, and how to leave.
 * @returns The screen and its title.
 */
export function createAuthPage(args: ICreateAuthPageArgs): ICreatedAuthPage {
  const { page, language } = args;
  return {
    title: createIdentityTranslate(language)(AUTH_PAGE_TITLES[page]),
    element: <UiTranslationProvider language={language}>{authPageElementOf(args)}</UiTranslationProvider>,
  };
}

/**
 * The screen of `args.page`, with the platform's `fetch` of the screens.
 *
 * @param args See {@link ICreateAuthPageArgs}.
 * @returns The screen.
 */
function authPageElementOf(args: ICreateAuthPageArgs): ReactElement {
  const { page, language, leave } = args;
  const { fetch, retryAfter } = createAuthFetch(language);
  const parameters = new URLSearchParams(args.search);
  const i18n = { language };
  if (page === "consent") {
    const authorizationId = parameters.get("authorization");
    return <ConsentPage i18n={i18n} fetch={fetch} authorizationId={authorizationId} navigate={leave} />;
  }
  const api = createSignInApi(fetch);
  if (page === "acceptInvitation") {
    const token = invitationTokenOf(args.hash ?? "");
    function handleAccepted(): void {
      leave("/");
    }
    return (
      <AcceptInvitationPage
        i18n={i18n}
        api={api}
        retryAfter={retryAfter}
        token={token}
        onComplete={handleAccepted}
      />
    );
  }
  function handleSignedIn(): void {
    leave(returnTargetOf(parameters.get("returnTo")));
  }
  const forceSignIn = parameters.get("prompt") === "login";
  return (
    <SignInPage
      i18n={i18n}
      api={api}
      retryAfter={retryAfter}
      forceSignIn={forceSignIn}
      onComplete={handleSignedIn}
    />
  );
}
