import type { License } from "@funduslabs/platform-sdk";
import {
  Badge,
  type BadgeProps,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DescriptionList,
  type DescriptionListItem,
  Progress,
} from "@funduslabs/ui";
import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useHost } from "../host/HostContext.tsx";
import type { HostI18n } from "../i18n/createHostI18n.ts";
import { formatDate } from "./formatDate.ts";
import type { LicenseStatus, OrganizationProduct } from "./interfaces.ts";

const statusTone: Readonly<Record<LicenseStatus | "none", NonNullable<BadgeProps["tone"]>>> = {
  none: "neutral",
  pending: "info",
  trial: "data",
  active: "success",
  cancelled: "warning",
  expired: "neutral",
  suspended: "danger",
};

/**
 * A product and the organization's license of it: status, plan, dates,
 * seats used against the plan's limit and the other limits, and a warning
 * when the console cannot load the product. Read-only: operators give and
 * change licenses.
 */
export function ProductLicenseCard({ product }: { product: OrganizationProduct }) {
  const { i18n, unavailable } = useHost();
  const { license } = product;
  const loadProblem =
    product.status === "available"
      ? unavailable.some((entry) => entry.product.slug === product.slug)
        ? "failed"
        : undefined
      : product.status;
  const status = license?.status ?? "none";
  const name = i18n.pick(product.name);
  return (
    <Card notched className="flex h-full flex-col" data-product={product.slug}>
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
          <Badge tone={statusTone[status]} dot>
            {i18n.t(`licenses.status.${status}`)}
          </Badge>
        }
      />
      <CardContent className="flex flex-1 flex-col gap-4">
        {license === undefined ? (
          <p className="text-fg-muted">{i18n.t("licenses.noLicense")}</p>
        ) : (
          <DescriptionList items={detailsOf(product, license, i18n)} />
        )}
        {license?.status === "suspended" && (
          <p className="text-sm text-fg-muted">{i18n.t("licenses.suspendedDescription")}</p>
        )}
      </CardContent>
      {loadProblem !== undefined && (
        <CardFooter tone="warning" className="items-start gap-3">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <p className="font-medium">{i18n.t("licenses.cannotLoad.title")}</p>
            <p className="text-fg-muted">
              {/* What happened, and on its own line what can be done. */}
              <span className="block">{i18n.t(`licenses.cannotLoad.${loadProblem}`)}</span>
              <span className="block">
                {i18n.t(
                  loadProblem === "incompatible"
                    ? "licenses.cannotLoad.updateHint"
                    : "licenses.cannotLoad.retryHint",
                )}
              </span>
            </p>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}

/** Plan, the dates of the status, seats and the product's other limits. */
function detailsOf(product: OrganizationProduct, license: License, i18n: HostI18n): DescriptionListItem[] {
  const plan = product.plans.find((candidate) => candidate.id === license.plan);
  const date = (value: string | null | undefined) => formatDate(i18n.language, value);
  const items: DescriptionListItem[] = [
    { key: "plan", term: i18n.t("licenses.plan"), details: plan?.name ?? license.plan ?? "" },
  ];
  const dated = (key: string, value: string | null | undefined) => {
    if (typeof value === "string") items.push({ key, term: i18n.t(`licenses.${key}`), details: date(value) });
  };
  if (license.status === "trial" || license.status === "cancelled") dated("trialEndsAt", license.trialEndsAt);
  if (license.status !== "expired") dated("endsAt", license.endsAt);
  dated("expiredAt", license.expiredAt);
  dated("dataRetainedUntil", license.dataRetainedUntil);
  items.push({ key: "seats", term: i18n.t("licenses.seats"), details: seatsOf(license, i18n) });
  for (const [key, value] of Object.entries(license.limits ?? {})) {
    if (key === "seats") continue;
    items.push({ key: `limit-${key}`, term: key, details: limitText(value, i18n) });
  }
  return items;
}

/** Seats used against the limit, with a bar when there is one. */
function seatsOf(license: License, i18n: HostI18n): ReactNode {
  const used = license.usage?.seats ?? 0;
  const limit = license.limits?.seats;
  if (typeof limit !== "number") return i18n.t("licenses.seatsUnlimited", { used });
  const text = i18n.t("licenses.seatsUsed", { used, limit });
  return (
    <div className="flex flex-col gap-1.5">
      <span>{text}</span>
      <Progress
        value={Math.min(used, limit)}
        max={Math.max(limit, 1)}
        tone={used > limit ? "danger" : used === limit ? "warning" : "data"}
        aria-label={text}
        size="sm"
      />
    </div>
  );
}

function limitText(value: number | string | boolean | null | undefined, i18n: HostI18n): string {
  if (value === null || value === undefined) return i18n.t("licenses.unlimited");
  if (typeof value === "boolean") return i18n.t(value ? "licenses.yes" : "licenses.no");
  return typeof value === "number" ? value.toLocaleString(i18n.language) : value;
}
