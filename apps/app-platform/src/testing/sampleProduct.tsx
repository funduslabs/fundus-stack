import { useLanguage, useRequestedAction } from "@fundusstack/module-sdk";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@fundusstack/ui";
import { useState } from "react";
import type { FederationRuntime } from "../bootstrap/loadProducts.ts";
import { connectorPages, mcpGatewayPages, MockListPage, mockRoutes, notesPages } from "./mockProducts.tsx";

/** The sample product's own texts, in every language. */
const TEXTS = {
  en: {
    recent: "Recent notes",
    create: "Create notebook",
    createDescription: "The sample product opened this dialog for its command.",
    close: "Close",
  },
  de: {
    recent: "Neueste Notizen",
    create: "Notizbuch anlegen",
    createDescription: "Das Beispielprodukt hat diesen Dialog für seinen Befehl geöffnet.",
    close: "Schließen",
  },
} as const;

/** The notebooks; the command `create-notebook` of the manifest opens its create dialog. */
function NotebooksPage() {
  const text = TEXTS[useLanguage()];
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(true));
  return (
    <MockListPage page={notesPages.notebooks}>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent closeLabel={text.close}>
          <DialogHeader>
            <DialogTitle>{text.create}</DialogTitle>
            <DialogDescription>{text.createDescription}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </MockListPage>
  );
}

function RecentNotes() {
  return <p>{TEXTS[useLanguage()].recent}</p>;
}

/** The `./routes` of the sample product `notes`, as its remote would export it. */
const notesRoutes = mockRoutes(Object.values(notesPages), { notebooks: NotebooksPage });

/** What the remote `fundus_notes` exposes. */
const exposed: Record<string, unknown> = {
  "fundus_notes/routes": { default: notesRoutes },
  "fundus_notes/RecentNotes": { default: RecentNotes },
  "fundus_mcp_gateway/routes": { default: mockRoutes(mcpGatewayPages) },
  "fundus_connector/routes": { default: mockRoutes(connectorPages) },
};

/**
 * A Module Federation runtime that serves the sample product `notes`
 * (its routes and its fill of `platform.home.widgets`) and the mock
 * products `mcp-gateway` and `connector` from memory; any other remote
 * fails to load, as an unreachable one would.
 */
export const sampleFederation: FederationRuntime = {
  registerRemotes: () => {},
  loadRemote: async <T,>(id: string) => {
    if (!(id in exposed)) throw new Error(`${id} cannot be loaded`);
    return exposed[id] as T;
  },
};
