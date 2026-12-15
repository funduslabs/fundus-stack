import { useLanguage } from "@fundusstack/module-sdk";
import { createElement } from "react";

/** The sample product's own text, in every language. */
const RECENT = { en: "Recent notes", de: "Neueste Notizen" } as const;

/** The sample product's fill of the platform slot `platform.home.widgets`. */
export default function RecentNotes() {
  return createElement("p", { "data-testid": "recent-notes" }, RECENT[useLanguage()]);
}
