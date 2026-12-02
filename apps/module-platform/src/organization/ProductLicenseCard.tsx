import type { License } from "@funduslabs/platform-sdk";
import {
  Badge,
  type BadgeProps,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DescriptionList,
  type DescriptionListItem,
  Progress,
} from "@funduslabs/ui";
import type { ReactNode } from "react";
import { useHost } from "../host/HostContext.tsx";
import type { HostI18n } from "../i18n/createHostI18n.ts";
import { formatDate } from "./formatDate.ts";
import type { LicenseStatus, OrganizationProduct } from "./interfaces.ts";

/** What an administrator can do with a license in its status (ADR G-0012 §12). */
export type LicenseAction = "acquire" | "activate" | "changePlan" | "cancel" | "renew";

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
 * The actions of a license's status: acquire without one, activate
 * (convert) a trial, change the plan while it gives access and the product
 * has another plan, cancel a trial or an active license, renew a cancelled
 * or expired one. Suspended licenses are the operator's, pending ones wait
 * for an outside step: neither has actions.
 */
function licenseActionsOf(product: OrganizationProduct): LicenseAction[] {
  const { license } = product;
  if (license === undefined) return ["acquire"];
  const changePlan: LicenseAction[] = product.plans.length > 1 ? ["changePlan"] : [];
  switch (license.status) {
    case "trial":
      return ["activate", ...changePlan, "cancel"];
    case "active":
      return [...changePlan, "cancel"];
    case "cancelled":
      return ["renew", ...changePlan];
    case "expired":
      return ["renew"];
    default:
      return [];
  }
}

/**
 * A product and the organization's license of it: status, plan, dates,
 * seats used against the plan's limit and the other limits, and the
 * actions of the status for those who may manage licenses.
 */
export function ProductLicenseCard({
  product,
  canManage,
  onAction,
}: {
  product: OrganizationProduct;
  canManage: boolean;
  onAction: (action: LicenseAction) => void;
}) {
  const { i18n } = useHost();
  const { license } = product;
  const status = license?.status ?? "none";
  const name = i18n.pick(product.name);
  const actions = canManage ? licenseActionsOf(product) : [];
  return (
    <Card className="flex h-full flex-col" data-product={product.slug}>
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
      <CardContent className="flex-1">
        {license === undefined ? (
          <p className="text-fg-muted">{i18n.t("licenses.noLicense")}</p>
        ) : (
          <DescriptionList items={detailsOf(product, license, i18n)} />
        )}
        {license?.status === "suspended" && (
          <p className="mt-4 text-sm text-fg-muted">{i18n.t("licenses.suspendedDescription")}</p>
        )}
      </CardContent>
      {actions.length > 0 && (
        <CardFooter className="flex flex-wrap justify-end gap-2">
          {actions.map((action) => (
            <Button
              key={action}
              size="sm"
              variant={action === "cancel" || action === "changePlan" ? "secondary" : "primary"}
              aria-label={i18n.t(`licenses.${action}Label`, { product: name })}
              onClick={() => onAction(action)}
            >
              {i18n.t(`licenses.${action}`)}
            </Button>
          ))}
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
