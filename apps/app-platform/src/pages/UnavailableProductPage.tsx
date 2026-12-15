import { Button, EmptyState, Page } from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import { CircleOff } from "lucide-react";
import type { HostProduct } from "../bootstrap/interfaces.ts";
import { useHost } from "../host/HostContext.tsx";

/** What `/<slug>/…` shows for a product the user may use but the host could not load. */
export function UnavailableProductPage({ product }: { product: HostProduct }) {
  const { i18n } = useHost();
  return (
    <Page>
      <h1 className="sr-only">{i18n.t("product.unavailableTitle", { product: i18n.pick(product.name) })}</h1>
      <EmptyState
        icon={<CircleOff />}
        title={i18n.t("product.unavailableTitle", { product: i18n.pick(product.name) })}
        description={i18n.t("product.unavailableDescription")}
        actions={
          <Button asChild variant="secondary">
            <Link to="/">{i18n.t("product.backHome")}</Link>
          </Button>
        }
      />
    </Page>
  );
}
