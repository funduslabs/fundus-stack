import { useLanguage, usePlatform } from "@fundusstack/module-sdk";
import { createElement, type ReactElement } from "react";

/** The sample product's own greeting, in every language. */
const GREETINGS = {
  en: (name: string, slug: string) => `Hello ${name}, these are your notebooks in ${slug}`,
  de: (name: string, slug: string) => `Hallo ${name}, das sind deine Notizbücher in ${slug}`,
} as const;

/** The page of the sample product: who sees it, through the host's platform object. */
export function NotebooksPage(): ReactElement {
  const { principal, module } = usePlatform();
  const greet = GREETINGS[useLanguage()];
  return createElement("h1", { "data-testid": "notes-page" }, greet(principal.displayName, module.slug));
}
