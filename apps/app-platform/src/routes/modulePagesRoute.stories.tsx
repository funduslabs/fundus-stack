import type { Meta } from "@storybook/react-vite";
import { moduleOf, modules } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Module pages" } satisfies Meta;

export default meta;

/** A product's own address only leads to its first page. */
export const SampleProduct = at({ path: "/notes", heading: "Notebooks" });

export const SampleProductNotebooks = at({ path: "/notes/notebooks", heading: "Notebooks" });

/** The product's command `create-notebook` (`?action=create`), answered with `useRequestedAction`. */
export const SampleProductCommand = at({
  path: "/notes/notebooks?action=create",
  heading: "Notebooks",
  dialog: "Create notebook",
});

export const SampleProductShared = at({ path: "/notes/shared", heading: "Shared with me" });

export const SampleProductTemplates = at({ path: "/notes/templates", heading: "Templates" });

export const Gateway = at({ path: "/gateway", heading: "Servers" });

export const GatewayServers = at({ path: "/gateway/servers", heading: "Servers" });

export const GatewayConnections = at({ path: "/gateway/connections", heading: "Connections" });

export const GatewayPolicies = at({ path: "/gateway/policies", heading: "Policies" });

export const GatewayAuditLog = at({ path: "/gateway/audit-log", heading: "Audit log" });

export const Connector = at({ path: "/connector", heading: "Sources" });

export const ConnectorSources = at({ path: "/connector/sources", heading: "Sources" });

export const ConnectorSyncs = at({ path: "/connector/syncs", heading: "Syncs" });

/** Two modules want the one banner of `notes`: the first in registration order wins. */
export const ExtensionPointConflict = at(
  { path: "/notes/notebooks", heading: "Notebooks" },
  { modules: [...modules, moduleOf("x-banner-a", "Banner A", 4), moduleOf("x-banner-b", "Banner B", 5)] },
);

/** A page of `notes` opened directly while another module never answers: the console waits only for `notes`. */
export const SampleProductWhileModuleNeverAnswers = at(
  { path: "/notes/notebooks", heading: "Notebooks" },
  { modules: [moduleOf("x-silent", "Silent", 0), ...modules] },
);

/** A module whose pages break the route tree is defective; the others keep working. */
export const ModuleWithBrokenPages = at(
  { path: "/notes/notebooks", heading: "Notebooks" },
  { modules: [...modules, moduleOf("x-duplicate", "Duplicate", 4)] },
);

/** An installation with a receiver of usage events, and a product whose pages crash. */
export const WithUsageReceiver = at(
  { path: "/notes/notebooks", heading: "Notebooks" },
  { modules: [...modules, moduleOf("x-usage", "Usage", 4), moduleOf("crashing", "Crashing", 5)] },
);
