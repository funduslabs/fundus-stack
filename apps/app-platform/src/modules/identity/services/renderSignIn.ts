import type { Language } from "@fundusstack/module-sdk";
import type { Root } from "react-dom/client";
import { renderAuthPage } from "./renderAuthPage.tsx";
import { signInPathFor } from "./signInPathFor.ts";

/**
 * Shows the sign-in in place of the console when the browser has no
 * session: the address becomes the sign-in's, which returns to it.
 *
 * @param root The root the console was to render into.
 * @param language The language of the browser.
 */
export function renderSignIn(root: Root, language: Language): void {
  history.replaceState(null, "", signInPathFor(`${location.pathname}${location.search}${location.hash}`));
  renderAuthPage(root, "signIn", language);
}
