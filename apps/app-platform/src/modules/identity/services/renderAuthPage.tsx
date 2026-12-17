import type { Language } from "@fundusstack/module-sdk";
import { StrictMode } from "react";
import type { Root } from "react-dom/client";
import type { IAuthPage } from "../interfaces/IAuthPage.ts";
import { createAuthPage } from "./createAuthPage.tsx";

/**
 * Renders a screen without the console: sign-in, consent or accepting an
 * invitation. They load no product and need no session to start; each
 * leaves the page with a full navigation, so the console starts afresh
 * with the new session.
 *
 * @param root The root the page renders into.
 * @param page The screen of the address.
 * @param language The language of the browser.
 */
export function renderAuthPage(root: Root, page: IAuthPage, language: Language): void {
  // Read before the address bar loses the invitation's token.
  const { hash } = location;
  if (page === "acceptInvitation") dropHash();
  const { title, element } = createAuthPage({ page, language, search: location.search, hash, leave });
  document.documentElement.lang = language;
  document.title = title;
  root.render(<StrictMode>{element}</StrictMode>);
}

/**
 * Leaves the screen with a full navigation.
 *
 * @param target The path or URL to go to.
 */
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
