import type { Meta } from "@storybook/react-vite";
import { ADMIN, IN_DEMO, MEMBER, type Persona } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Secrets" } satisfies Meta;

export default meta;

const GERMAN: Persona = { ...ADMIN, locale: "de" };

/** The address of a secret, as `SecretField` links to it. */
const secretAt = (reference: string): string =>
  `/organization/secrets?reference=${encodeURIComponent(reference)}`;

/** The root folder: its folders, then its secrets. */
export const Secrets = at({ path: "/organization/secrets", heading: "Secrets" });

/** The form of a new secret, as the command menu opens it: with a choice of the folder. */
export const CreateSecret = at({
  path: "/organization/secrets?action=create",
  heading: "Secrets",
  dialog: "New Secret",
});

/** A folder with a folder that a secret source backs. */
export const Folder = at({ path: "/organization/secrets?path=/payments", heading: "Secrets" });

/** A folder without anything in it. */
export const FolderEmpty = at({ path: "/organization/secrets?path=/staging", heading: "Secrets" });

/** A folder that a secret source backs, read live and read-only. */
export const SourceFolder = at({ path: "/organization/secrets?path=/payments/db", heading: "Secrets" });

/** A level inside the source, which is no folder of the platform. */
export const SourceSubfolder = at({
  path: "/organization/secrets?path=/payments/db/replica",
  heading: "Secrets",
});

/** The source does not answer. */
export const SourceUnavailable = at(
  { path: "/organization/secrets?path=/payments/db", heading: "Secrets" },
  { isSecretSourceDown: true },
);

/** Who has which right on a folder, given there or above. */
export const FolderAccess = at({
  path: "/organization/secrets?path=/payments&tab=access",
  heading: "Secrets",
});

/** The folder does not exist, or the user may not see it. */
export const FolderMissing = at({ path: "/organization/secrets?path=/nowhere", heading: "Secrets" });

/** A member who may list and use one folder: the ones above only lead there. */
export const SecretsAsMember = at(
  { path: "/organization/secrets", heading: "Secrets" },
  { persona: MEMBER, secretRights: ["list", "use"], secretPaths: ["/payments"] },
);

/** A member without a right on any folder. */
export const SecretsWithoutRights = at(
  { path: "/organization/secrets", heading: "Secrets" },
  { persona: MEMBER },
);

/** The browser in German. */
export const SecretsInGerman = at(
  { path: "/organization/secrets?path=/payments/db", heading: "Secrets" },
  { persona: GERMAN },
);

/** One secret, used by a product and by a customer service. */
export const Secret = at({ path: secretAt("secret://payments/STRIPE_API_KEY"), heading: "STRIPE_API_KEY" });

/** A secret no service uses. */
export const SecretUnused = at({
  path: secretAt("secret://payments/STRIPE_WEBHOOK_SECRET"),
  heading: "STRIPE_WEBHOOK_SECRET",
});

/** A secret of a secret source: with the time it was read, and nothing to change here. */
export const SecretOfSource = at({
  path: secretAt("secret://payments/db/DATABASE_PASSWORD"),
  heading: "DATABASE_PASSWORD",
});

/** The source of the secret does not answer. */
export const SecretOfSourceUnavailable = at(
  { path: secretAt("secret://payments/db/DATABASE_PASSWORD"), heading: "DATABASE_PASSWORD" },
  { isSecretSourceDown: true },
);

/** For somebody who may see the secret, but neither its value nor change it. */
export const SecretAsMember = at(
  { path: secretAt("secret://payments/STRIPE_API_KEY"), heading: "STRIPE_API_KEY" },
  { persona: MEMBER, secretRights: ["list", "use"], secretPaths: ["/payments"] },
);

/** The reference names no secret the user may see. */
export const SecretMissing = at({ path: secretAt("secret://payments/GONE"), heading: "Secrets" });

/** One secret in German. */
export const SecretInGerman = at(
  { path: secretAt("secret://payments/STRIPE_API_KEY"), heading: "STRIPE_API_KEY" },
  { persona: GERMAN },
);

/** A demo: folders can be created, but no secret, also not through the address. */
export const SecretsInDemo = at({ path: "/organization/secrets?action=create", heading: "Secrets" }, IN_DEMO);

/** The same in German. */
export const SecretsInDemoInGerman = at(
  { path: "/organization/secrets", heading: "Secrets" },
  { ...IN_DEMO, persona: GERMAN },
);

/** A demo, for a member who could not store a secret anyway: nothing to explain. */
export const SecretsInDemoAsMember = at(
  { path: "/organization/secrets", heading: "Secrets" },
  { ...IN_DEMO, persona: MEMBER, secretRights: ["list", "use"], secretPaths: ["/payments"] },
);

/** A demo: the secret can be read and deleted, its value not replaced. */
export const SecretInDemo = at(
  { path: secretAt("secret://payments/STRIPE_API_KEY"), heading: "STRIPE_API_KEY" },
  IN_DEMO,
);
