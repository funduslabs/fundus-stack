// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/inter";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/geist";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/space-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/dm-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- the host's stylesheet
import "./styles.css";
import { createRoot } from "react-dom/client";
import { authPageOf } from "./modules/identity/services/authPageOf.ts";
import { renderAuthPage } from "./modules/identity/services/renderAuthPage.tsx";
import { renderSignIn } from "./modules/identity/services/renderSignIn.ts";
import { fallbackLanguageOf } from "./services/fallbackLanguageOf.ts";
import { startHost } from "./services/startHost.tsx";

/**
 * Starts the page in its `#root`; `cspNonce.ts`, the first entry, has set
 * the nonce. The screens without the console (sign-in, consent, invitation)
 * start without it; every other address starts the console, which shows
 * the sign-in without a session.
 */
function mount(): void {
  const element = document.getElementById("root");
  if (element === null) return;
  const root = createRoot(element);
  const language = fallbackLanguageOf(navigator.language);
  const page = authPageOf(location.pathname);
  if (page !== undefined) return renderAuthPage(root, page, language);
  function handleUnauthenticated(): void {
    renderSignIn(root, language);
  }
  void startHost(root, handleUnauthenticated);
}

mount();
