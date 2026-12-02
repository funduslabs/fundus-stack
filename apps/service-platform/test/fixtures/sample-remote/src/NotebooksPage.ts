import { usePlatform } from "@funduslabs/module-sdk";
import { createElement } from "react";

/** The page of the sample product: who sees it, through the host's platform object. */
export default function NotebooksPage() {
  const { i18n, principal, product } = usePlatform();
  return createElement(
    "h1",
    { "data-testid": "notes-page" },
    i18n.t("greeting", { name: principal.displayName, product: product.slug }),
  );
}
