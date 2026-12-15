import { PlatformProvider } from "@fundusstack/module-sdk/host";
import { Alert } from "@fundusstack/ui";
import { Component, type ComponentType, createElement, type ReactNode, Suspense, use, useMemo } from "react";
import type { LoadedProduct } from "../bootstrap/interfaces.ts";
import { useHost } from "../host/HostContext.tsx";
import { useFederation } from "./FederationContext.tsx";

/** A component a remote exposes for a slot. */
type SlotComponent = ComponentType<Record<string, unknown>>;

/** Components of fills already requested, by `<remote>/<expose>`, so each loads once per page. */
const components = new Map<string, Promise<SlotComponent>>();

export interface PluginSlotProps {
  /** `<slug>.<view>.<place>`, e.g. `platform.home.widgets`. */
  readonly id: string;
  /** What the slot passes to every fill; part of the slot owner's contract. */
  readonly props?: Readonly<Record<string, unknown>>;
}

/**
 * Renders the fills of a slot (ADR G-0011 §4.8, ADR G-0016 §7): those the
 * platform listed for the user, of products the host loaded, by `order`.
 * Each fill's component loads lazily from its remote, inside the platform
 * object of the product that fills and its own error boundary, so a broken
 * plugin never breaks the page. Without fills it renders nothing.
 */
export function PluginSlot({ id, props = {} }: PluginSlotProps) {
  const { loaded } = useHost();
  const fills = useMemo(
    () =>
      loaded
        .flatMap((product) =>
          product.product.slotFills.filter((fill) => fill.slot === id).map((fill) => ({ product, fill })),
        )
        .toSorted((a, b) => a.fill.order - b.fill.order),
    [loaded, id],
  );
  if (fills.length === 0) return null;
  return (
    <div data-slot-id={id} className="contents">
      {fills.map(({ product, fill }) => (
        <SlotFill
          key={`${product.product.slug}:${fill.expose}`}
          product={product}
          expose={fill.expose}
          props={props}
        />
      ))}
    </div>
  );
}

function SlotFill({
  product,
  expose,
  props,
}: {
  product: LoadedProduct;
  expose: string;
  props: Readonly<Record<string, unknown>>;
}) {
  const remoteName = product.product.module?.remoteName ?? "";
  return (
    <SlotErrorBoundary>
      <PlatformProvider platform={product.platform}>
        <Suspense fallback={null}>
          <ExposedComponent id={`${remoteName}/${expose.replace(/^\.\//u, "")}`} props={props} />
        </Suspense>
      </PlatformProvider>
    </SlotErrorBoundary>
  );
}

/** Renders the default export of an exposed module, loaded once per page. */
function ExposedComponent({ id, props }: { id: string; props: Readonly<Record<string, unknown>> }) {
  const federation = useFederation();
  let loading = components.get(id);
  if (loading === undefined) {
    loading = federation.loadRemote<{ default?: unknown }>(id).then((exposed) => {
      if (typeof exposed?.default !== "function")
        throw new Error(`${id} has no component as default export.`);
      return exposed.default as SlotComponent;
    });
    components.set(id, loading);
  }
  return createElement(use(loading), props);
}

/** Keeps a failing fill to itself. */
class SlotErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? <SlotFailed /> : this.props.children;
  }
}

function SlotFailed() {
  const { i18n } = useHost();
  return <Alert tone="warning">{i18n.t("slot.failed")}</Alert>;
}
