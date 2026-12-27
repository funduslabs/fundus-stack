import type { Meta } from "@storybook/react-vite";
import { DEVELOPER, localModuleOf, moduleOf, modules } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Module status" } satisfies Meta;

export default meta;

/** A module that fails to load, opened by its address: the page says so. */
export const UnavailableModule = at({ path: "/legacy", heading: "Legacy is unavailable" });

/** The same in an installation that offers help. */
export const UnavailableModuleWithSupport = at(
  { path: "/legacy", heading: "Legacy is unavailable" },
  { supportUrl: "mailto:it-help@kestrel.example" },
);

/** A module that never answers, opened by its address: unavailable after 10 s. */
export const ModuleNeverAnswersOpened = at(
  { path: "/x-silent", heading: "Silent is unavailable" },
  { modules: [...modules, moduleOf("x-silent", "Silent", 4)] },
);

/** A module that fails a check of the host: off, and its address says so. */
export const DefectiveModule = at(
  { path: "/x-broken", heading: "Broken cannot be shown" },
  { modules: [...modules, moduleOf("x-broken", "Broken", 4)] },
);

/** A developer's local module whose development server does not answer: the page says what to check. */
export const LocalModuleDoesNotAnswer = at(
  { path: "/x-offline", heading: "x-offline is unavailable" },
  { persona: DEVELOPER, localModules: [localModuleOf(5, "x-offline", "http://localhost:5199")] },
);
