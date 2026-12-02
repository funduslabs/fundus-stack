import type { Language } from "@funduslabs/module-sdk";
import { StrictMode } from "react";
import type { Root } from "react-dom/client";
import { createHostI18n } from "../i18n/createHostI18n.ts";
import { AcceptInvitationPage } from "../pages/AcceptInvitationPage.tsx";
import { ConsentPage } from "../pages/ConsentPage.tsx";
import { SignInPage } from "../pages/SignInPage.tsx";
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
  const i18n = createHostI18n(language);
  document.documentElement.lang = language;
  document.title = i18n.t(`signIn.titles.${page}`);
  const { fetch, retryAfter } = createAuthFetch(language);
  const api = createSignInApi(fetch);
  const parameters = new URLSearchParams(location.search);
  let content;
  switch (page) {
    case "signIn":
      content = (
        <SignInPage
          i18n={i18n}
          api={api}
          retryAfter={retryAfter}
          forceSignIn={parameters.get("prompt") === "login"}
          onComplete={() => leave(returnTargetOf(parameters.get("returnTo")))}
        />
      );
      break;
    case "consent":
      content = (
        <ConsentPage
          i18n={i18n}
          fetch={fetch}
          authorizationId={parameters.get("authorization")}
          navigate={leave}
        />
      );
      break;
    case "acceptInvitation":
      content = (
        <AcceptInvitationPage
          i18n={i18n}
          api={api}
          retryAfter={retryAfter}
          token={takeInvitationToken()}
          onComplete={() => leave("/")}
        />
      );
      break;
  }
  root.render(<StrictMode>{content}</StrictMode>);
}

/** Leaves the screen with a full navigation. */
function leave(target: string): void {
  location.assign(target);
}

/**
 * The token of the invitation link (`#token=…`), removed from the address
 * bar and the history at once, so it is not shared or kept by accident.
 */
function takeInvitationToken(): string | undefined {
  const token = new URLSearchParams(location.hash.slice(1)).get("token");
  if (location.hash !== "") history.replaceState(history.state, "", `${location.pathname}${location.search}`);
  return token === null || token === "" ? undefined : token;
}
