import { FundusError } from "@funduslabs/core";
import type { License } from "@funduslabs/platform-sdk";
import { platformQueryKey, usePlatformClient } from "@funduslabs/platform-sdk/react";
import { Alert, Button, EmptyState, Page, PageHeader, Skeleton, toast } from "@funduslabs/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { useRef, useState } from "react";
import { useHost } from "../host/HostContext.tsx";
import type { HostI18n } from "../i18n/createHostI18n.ts";
import { acquireLicense } from "./acquireLicense.ts";
import { type Confirmation, ConfirmDialog } from "./ConfirmDialog.tsx";
import { errorTextOf } from "./errorTextOf.ts";
import { formatDate } from "./formatDate.ts";
import type { OrganizationProduct } from "./interfaces.ts";
import { type PlanChoice, PlanDialog } from "./PlanDialog.tsx";
import { type LicenseAction, ProductLicenseCard } from "./ProductLicenseCard.tsx";
import { readOrganizationProducts } from "./readOrganizationProducts.ts";
import { patchVersioned, readVersioned, type Versioned } from "./versioned.ts";

/** The permission to acquire, cancel and renew licenses (ADR G-0012 §12). */
export const MANAGE_LICENSES = "platform.manage_licenses";

type LicenseAttributes = Omit<License, "id">;

/** The plan dialog that is open: acquiring a product or changing the plan of its license. */
type PlanChange =
  | { readonly kind: "acquire"; readonly product: OrganizationProduct }
  | {
      readonly kind: "change";
      readonly product: OrganizationProduct;
      readonly license: Versioned<LicenseAttributes>;
      readonly id: string;
    };

const licensePath = (id: string) => `/api/platform/v1/organization/licenses/${encodeURIComponent(id)}`;

/**
 * Products and licenses (`/organization/products`): every product the
 * installation offers, the organization's license of it with plan, dates,
 * seats and limits, and, for holders of `platform.manage_licenses`,
 * acquiring (plan choice, trial), activating a trial, changing the plan,
 * cancelling and renewing. Members without the permission see the
 * licenses read-only.
 *
 * Before it asks, the page reads the license again with its `ETag`: the
 * question describes that state (when access ends, for example), and the
 * change is sent with `If-Match` of it, so any change in between fails
 * instead of being applied to a state the user did not see.
 */
export function ProductsPage() {
  const { i18n, session, fetch } = useHost();
  const { tenantId, principalId } = usePlatformClient();
  const scope = { tenantId, principalId };
  const queryClient = useQueryClient();
  const productsKey = platformQueryKey(scope, "products", "organization");
  const products = useQuery({
    queryKey: productsKey,
    queryFn: ({ signal }) => readOrganizationProducts(fetch, signal),
  });
  const canManage = session.permissions.includes(MANAGE_LICENSES);
  const [planChange, setPlanChange] = useState<PlanChange>();
  const [confirmation, setConfirmation] = useState<Confirmation>();
  // Only the latest action may ask: an earlier read that answers late is dropped.
  const latestAction = useRef(0);

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: productsKey }),
      queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "licenses") }),
    ]);
  /** Says why something failed and shows the current state. */
  const fail = async (error: unknown) => {
    toast.error(errorTextOf(error, i18n));
    await refresh();
  };
  /**
   * Runs a change, says how it went and shows the current state. Resolves
   * `false` only when trying the same request again may help (the answer
   * was lost or the platform was busy).
   */
  const change = async (work: () => Promise<unknown>, success: string): Promise<boolean> => {
    try {
      await work();
      toast.success(success);
      await refresh();
      return true;
    } catch (error) {
      await fail(error);
      return !isRetryable(error);
    }
  };

  const onAction = async (product: OrganizationProduct, action: LicenseAction) => {
    if (action === "acquire") return setPlanChange({ kind: "acquire", product });
    const shown = product.license;
    if (shown === undefined) return;
    const ticket = ++latestAction.current;
    let current: Versioned<LicenseAttributes>;
    try {
      current = await readVersioned<LicenseAttributes>(fetch, licensePath(shown.id));
    } catch (error) {
      return ticket === latestAction.current ? fail(error) : undefined;
    }
    if (ticket !== latestAction.current) return;
    if (current.attributes.status !== shown.status) {
      return fail(new FundusError("conflict", "The license changed meanwhile.", { status: 409 }));
    }
    if (action === "changePlan")
      return setPlanChange({ kind: "change", product, license: current, id: shown.id });
    const name = i18n.pick(product.name);
    const status = action === "cancel" ? "cancelled" : "active";
    setConfirmation({
      ...confirmationTextOf(action, current.attributes, name, i18n),
      run: async () => {
        await change(
          () =>
            patchVersioned(fetch, {
              path: licensePath(shown.id),
              type: "licenses",
              id: shown.id,
              etag: current.etag,
              attributes: { status },
            }),
          i18n.t(`licenses.${action}Done`, { product: name }),
        );
      },
    });
  };

  const submitPlan = (open: PlanChange, { plan, idempotencyKey }: PlanChoice) => {
    const name = i18n.pick(open.product.name);
    if (open.kind === "acquire") {
      return change(
        () => acquireLicense(fetch, { product: open.product.slug, plan, idempotencyKey }),
        i18n.t("licenses.acquireDone", { product: name }),
      );
    }
    if (plan === open.license.attributes.plan) return Promise.resolve(true);
    return change(
      () =>
        patchVersioned(fetch, {
          path: licensePath(open.id),
          type: "licenses",
          id: open.id,
          etag: open.license.etag,
          attributes: { plan },
        }),
      i18n.t("licenses.changePlanDone", { product: name }),
    );
  };

  return (
    <Page width="wide">
      <PageHeader
        title={i18n.t("licenses.title")}
        description={i18n.t("licenses.description", { tenant: session.tenant.name })}
      />
      {!canManage && (
        <Alert tone="info" className="mb-6">
          {i18n.t("licenses.readOnly")}
        </Alert>
      )}
      {products.isPending ? (
        <output
          className="grid gap-4 md:grid-cols-2"
          aria-busy="true"
          aria-label={i18n.t("licenses.loading")}
        >
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </output>
      ) : products.isError ? (
        <Alert
          tone="danger"
          title={i18n.t("licenses.loadFailed")}
          actions={
            <Button size="sm" onClick={() => void products.refetch()}>
              {i18n.t("admin.retry")}
            </Button>
          }
        />
      ) : products.data.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title={i18n.t("licenses.noProducts")}
          description={i18n.t("licenses.noProductsDescription")}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2" aria-label={i18n.t("licenses.list")}>
          {products.data.map((product) => (
            <li key={product.slug}>
              <ProductLicenseCard
                product={product}
                canManage={canManage}
                onAction={(action) => void onAction(product, action)}
              />
            </li>
          ))}
        </ul>
      )}
      {planChange !== undefined && (
        <PlanDialog
          key={`${planChange.kind}:${planChange.product.slug}`}
          plans={planChange.product.plans}
          initialPlan={
            planChange.kind === "change"
              ? (planChange.license.attributes.plan ?? "")
              : (planChange.product.defaultPlan ?? planChange.product.plans[0]?.id ?? "")
          }
          {...planDialogTextOf(planChange, i18n)}
          onSubmit={(choice) => submitPlan(planChange, choice)}
          onClose={() => setPlanChange(undefined)}
        />
      )}
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(undefined)} />
    </Page>
  );
}

/** Whether the same request may succeed when sent again: no answer, a busy or failing platform. */
function isRetryable(error: unknown): boolean {
  if (!(error instanceof FundusError)) return true;
  // A same-key request still running: sending it again later returns its answer.
  return error.status === 429 || error.status >= 500 || error.code === "idempotency_key_in_use";
}

function planDialogTextOf(open: PlanChange, i18n: HostI18n) {
  const product = i18n.pick(open.product.name);
  return open.kind === "acquire"
    ? {
        title: i18n.t("licenses.acquireTitle", { product }),
        description: i18n.t("licenses.acquireDescription"),
        submitLabel: i18n.t("licenses.acquire"),
      }
    : {
        title: i18n.t("licenses.changePlanTitle", { product }),
        description: i18n.t("licenses.changePlanDescription"),
        submitLabel: i18n.t("licenses.changePlan"),
      };
}

/**
 * What the confirmation of an action says, from the license as just read.
 * Cancelling ends access at the trial's end or the fixed end of the
 * license, or at once when it has none (ADR G-0012 §12); activating a trial
 * keeps a fixed end an operator set.
 */
function confirmationTextOf(
  action: "activate" | "cancel" | "renew",
  license: LicenseAttributes,
  product: string,
  i18n: HostI18n,
): Omit<Confirmation, "run"> {
  const title = i18n.t(`licenses.${action}Title`, { product });
  const confirm = i18n.t(`licenses.${action}`);
  const date = (value: string) => formatDate(i18n.language, value);
  if (action === "activate") {
    const description =
      typeof license.endsAt === "string"
        ? i18n.t("licenses.activateUntilDescription", { date: date(license.endsAt) })
        : i18n.t("licenses.activateDescription");
    return { title, confirm, description };
  }
  if (action === "renew") {
    const description =
      license.status === "cancelled"
        ? i18n.t("licenses.renewCancelledDescription")
        : i18n.t("licenses.renewExpiredDescription");
    return { title, confirm, description };
  }
  const end = license.status === "trial" ? license.trialEndsAt : license.endsAt;
  const description =
    typeof end === "string"
      ? i18n.t("licenses.cancelAtDescription", { date: date(end) })
      : i18n.t("licenses.cancelNowDescription");
  return { title, confirm, description, danger: true };
}
