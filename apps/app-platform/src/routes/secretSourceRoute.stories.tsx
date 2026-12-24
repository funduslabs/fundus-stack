import type { Meta } from "@storybook/react-vite";
import { ADMIN, IN_DEMO, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { DOWN_VAULT, OPS_VAULT } from "../../test/fixtures/secretFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Secret source" } satisfies Meta;

export default meta;

/** A source that answers and backs a folder. */
export const SecretSource = at({ path: `/secrets/sources/${OPS_VAULT}`, heading: "Ops vault" });

/** A source that does not answer and backs nothing. */
export const SecretSourceUnavailable = at({
  path: `/secrets/sources/${DOWN_VAULT}`,
  heading: "Legacy vault",
});

/** A source that does not exist. */
export const SecretSourceMissing = at({
  path: "/secrets/sources/01900000-0017-7000-9000-0000000000ff",
  heading: "Secret sources",
});

/** Without `platform.manage_secrets` the page is not found. */
export const SecretSourceAsMember = at(
  { path: `/secrets/sources/${OPS_VAULT}`, heading: "Page not found" },
  { persona: MEMBER },
);

/** The page in German. */
export const SecretSourceInGerman = at(
  { path: `/secrets/sources/${OPS_VAULT}`, heading: "Ops vault" },
  { persona: { ...ADMIN, locale: "de" } },
);

/** A demo: the source can be read and deleted, not changed, and it is not asked for its status. */
export const SecretSourceInDemo = at(
  { path: `/secrets/sources/${OPS_VAULT}`, heading: "Ops vault" },
  IN_DEMO,
);
