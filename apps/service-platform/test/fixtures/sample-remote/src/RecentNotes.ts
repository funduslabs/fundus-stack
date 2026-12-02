import { usePlatform } from "@funduslabs/module-sdk";
import { createElement } from "react";

/** The sample product's fill of the platform slot `platform.home.widgets`. */
export default function RecentNotes() {
  const { i18n } = usePlatform();
  return createElement("p", { "data-testid": "recent-notes" }, i18n.t("recent"));
}
