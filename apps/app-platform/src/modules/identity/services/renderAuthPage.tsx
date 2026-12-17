import type { Language } from "@fundusstack/module-sdk";
import { UiTranslationProvider } from "@fundusstack/ui";
import { type ReactElement, StrictMode } from "react";
import type { Root } from "react-dom/client";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import { createHostI18n } from "../../../services/createHostI18n.ts";
import { AcceptInvitationPage } from "../components/AcceptInvitationPage.tsx";
import { ConsentPage } from "../components/ConsentPage.tsx";
import { SignInPage } from "../components/SignInPage.tsx";
import type { AUTH_PATHS } from "./authPaths.ts";
import { createAuthFetch } from "./createAuthFetch.ts";
import { returnTargetOf } from "./returnTargetOf.ts";
import { createSignInApi } from "./signInApi.ts";

/**
 * Renders a screen without the console: sign-in, consent or accepting an
 * invitation. They load no product and need no session to start; each
 * leaves the page with a full navigation, so the console starts afresh
 * with the new session.
 */
export function renderAuthPage(root: Root, page: keyof typeof AUTH_PATHS, language: Language): void {
  // Read before the address bar loses the invitation's token.
  const { hash } = location;
  if (page === "acceptInvitation") dropHash();
  const { title, element } = createAuthPage({ page, language, search: location.search, hash, leave });
  document.documentElement.lang = language;
  document.title = title;
  root.render(<StrictMode>{element}</StrictMode>);
}

export interface AuthPageInput {
  readonly page: keyof typeof AUTH_PATHS;
  readonly language: Language;
  /** The query of the address: `returnTo` and `prompt` of the sign-in, `authorization` of the consent. */
  readonly search: string;
  /** The fragment of the address: `token` of an invitation link. */
  readonly hash?: string;
  /** Leaves the screen for a path or URL. */
  readonly leave: (target: string) => void;
}

/**
 * A screen without the console and its document title, built from the
 * address's query and fragment; `renderAuthPage` renders it, stories render
 * it at any address.
 */
export function createAuthPage(input: AuthPageInput): { title: string; element: ReactElement } {
  const { page, language } = input;
  const i18n = createHostI18n(language);
  return {
    title: i18n.t(`signIn.titles.${page}`),
    element: (
      <UiTranslationProvider language={language}>{authPageElementOf(input, i18n)}</UiTranslationProvider>
    ),
  };
}

/** The screen of `input.page`, with the platform's `fetch` of the screens. */
function authPageElementOf(input: AuthPageInput, i18n: IHostI18n): ReactElement {
  const { fetch, retryAfter } = createAuthFetch(input.language);
  const api = createSignInApi(fetch);
  const parameters = new URLSearchParams(input.search);
  const handleSignedIn = (): void => input.leave(returnTargetOf(parameters.get("returnTo")));
  const handleAccepted = (): void => input.leave("/");
  switch (input.page) {
    case "signIn":
      return (
        <SignInPage
          i18n={i18n}
          api={api}
          retryAfter={retryAfter}
          forceSignIn={parameters.get("prompt") === "login"}
          onComplete={handleSignedIn}
        />
      );
    case "consent":
      return (
        <ConsentPage
          i18n={i18n}
          fetch={fetch}
          authorizationId={parameters.get("authorization")}
          navigate={input.leave}
        />
      );
    case "acceptInvitation":
      return (
        <AcceptInvitationPage
          i18n={i18n}
          api={api}
          retryAfter={retryAfter}
          token={invitationTokenOf(input.hash ?? "")}
          onComplete={handleAccepted}
        />
      );
  }
}

/** Leaves the screen with a full navigation. */
function leave(target: string): void {
  location.assign(target);
}

/**
 * Removes the fragment, the token of an invitation link, from the address
 * bar and the history at once, so it is not shared or kept by accident.
 */
function dropHash(): void {
  if (location.hash !== "") history.replaceState(history.state, "", `${location.pathname}${location.search}`);
}

/** The token of an invitation link's fragment (`#token=…`). */
function invitationTokenOf(hash: string): string | undefined {
  const token = new URLSearchParams(hash.replace(/^#/u, "")).get("token");
  return token === null || token === "" ? undefined : token;
}
