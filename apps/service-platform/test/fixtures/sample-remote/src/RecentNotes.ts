import { useLanguage } from "@fundusstack/module-sdk";
import { createElement, type ReactElement } from "react";

/** The sample product's own text, in every language. */
const RECENT = { en: "Recent notes", de: "Neueste Notizen" } as const;

/** The sample module's plugin of `platform.home.widgets`. */
export function RecentNotes(): ReactElement {
  return createElement("p", { "data-testid": "recent-notes" }, RECENT[useLanguage()]);
}
