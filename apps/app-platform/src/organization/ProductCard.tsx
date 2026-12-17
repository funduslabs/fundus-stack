import { Badge, Card, CardContent, CardFooter, CardHeader } from "@fundusstack/ui";
import { TriangleAlert } from "lucide-react";
import { useHost } from "../hooks/useHost.ts";
import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";

/**
 * A product of the installation and whether it is enabled for the
 * organization, with a warning when the console cannot load an enabled
 * product and, for the owner and the admins, the platform's reason why a
 * product is off. Read-only: operators enable and disable products.
 */
export function ProductCard({ product }: { product: IOrganizationProduct }) {
  const { i18n, modules } = useHost();
  const loadProblem = !product.isEnabled
    ? undefined
    : product.status !== "available"
      ? product.status
      : modules.some(
            ({ module, status }) =>
              module.slug === product.slug && (status === "unavailable" || status === "defective"),
          )
        ? "failed"
        : undefined;
  const name = i18n.pick(product.name);
  // Why the platform keeps the product off, for the owner and the admins; the platform says it in English.
  const reason =
    product.statusReason === undefined ? undefined : (
      <span className="block">
        {i18n.t("productOverview.cannotLoad.reason")}{" "}
        <span lang={i18n.language === "en" ? undefined : "en"}>{product.statusReason}</span>
      </span>
    );
  return (
    <Card isNotched className="flex h-full flex-col" data-product={product.slug}>
      <CardHeader
        titleAs="h2"
        title={name}
        description={
          product.description === "" ? undefined : (
            // The platform describes products in English only so far.
            <span lang={i18n.language === "en" ? undefined : "en"}>{product.description}</span>
          )
        }
        actions={
          <Badge tone={product.isEnabled ? "success" : "neutral"} hasDot>
            {i18n.t(product.isEnabled ? "productOverview.enabled" : "productOverview.notEnabled")}
          </Badge>
        }
      />
      {!product.isEnabled && (
        <CardContent className="flex flex-1 flex-col gap-4">
          <p className="text-fg-muted">{i18n.t("productOverview.notEnabledDescription")}</p>
        </CardContent>
      )}
      {loadProblem !== undefined && (
        <CardFooter tone="warning" className="items-start gap-3">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <p className="font-medium">{i18n.t("productOverview.cannotLoad.title")}</p>
            <p className="text-fg-muted">
              {/* What happened, and on its own line what can be done. */}
              <span className="block">{i18n.t(`productOverview.cannotLoad.${loadProblem}`)}</span>
              <span className="block">
                {i18n.t(
                  loadProblem === "incompatible"
                    ? "productOverview.cannotLoad.updateHint"
                    : "productOverview.cannotLoad.retryHint",
                )}
              </span>
              {reason}
            </p>
          </div>
        </CardFooter>
      )}
      {loadProblem === undefined && reason !== undefined && (
        <CardFooter tone="warning" className="items-start gap-3">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <p className="font-medium">{i18n.t("productOverview.reasonTitle")}</p>
            <p className="text-fg-muted">{reason}</p>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
