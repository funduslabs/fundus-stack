import { defineRoutes, usePlatform, useRequestedAction } from "@funduslabs/module-sdk";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Page,
  PageHeader,
} from "@funduslabs/ui";
import { createRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FederationRuntime } from "../bootstrap/loadProducts.ts";

/** The notebooks; the command `create-notebook` of the manifest opens its create dialog. */
function NotebooksPage() {
  const { i18n } = usePlatform();
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(true));
  return (
    <Page>
      <PageHeader title={i18n.t("notebooks")} description={i18n.t("description")} />
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent closeLabel={i18n.t("close")}>
          <DialogHeader>
            <DialogTitle>{i18n.t("create")}</DialogTitle>
            <DialogDescription>{i18n.t("createDescription")}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </Page>
  );
}

function RecentNotes() {
  const { i18n } = usePlatform();
  return <p>{i18n.t("recent")}</p>;
}

/** The `./routes` of the sample product `notes`, as its remote would export it. */
const notesRoutes = defineRoutes(
  (parentRoute) => [createRoute({ getParentRoute: () => parentRoute, path: "/", component: NotebooksPage })],
  {
    translations: {
      en: {
        notebooks: "Notebooks",
        description: "A page of the sample product.",
        recent: "Recent notes",
        create: "Create notebook",
        createDescription: "The sample product opened this dialog for its command.",
        close: "Close",
      },
      de: {
        notebooks: "Notizbücher",
        description: "Eine Seite des Beispielprodukts.",
        recent: "Neueste Notizen",
        create: "Notizbuch anlegen",
        createDescription: "Das Beispielprodukt hat diesen Dialog für seinen Befehl geöffnet.",
        close: "Schließen",
      },
    },
  },
);

/** What the remote `fundus_notes` exposes. */
const exposed: Record<string, unknown> = {
  "fundus_notes/routes": { default: notesRoutes },
  "fundus_notes/RecentNotes": { default: RecentNotes },
};

/**
 * A Module Federation runtime that serves the sample product `notes`
 * (its routes and its fill of `platform.home.widgets`) from memory; any
 * other remote fails to load, as an unreachable one would.
 */
export const sampleFederation: FederationRuntime = {
  registerRemotes: () => {},
  loadRemote: async <T,>(id: string) => {
    if (!(id in exposed)) throw new Error(`${id} cannot be loaded`);
    return exposed[id] as T;
  },
};
