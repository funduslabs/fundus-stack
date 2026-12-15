import {
  defineExtensionPoint,
  defineModule,
  definePlugin,
  localizedText,
  on,
  platformNavigationItems,
  serverEvent,
} from "@fundusstack/module-sdk";
import { z } from "zod";
import { describe, expect, it } from "vitest";
import { handoffOpened } from "./fixtures/handoff/events.ts";
import { register, testRegistry } from "./registryHelpers.ts";

const item = { label: { en: "Items", de: "Einträge" }, icon: "list", path: "/items" };
const navigation = definePlugin(platformNavigationItems, { meta: item });

/** An extension point of the module `notes`. */
const point = (id: string) =>
  defineExtensionPoint({
    id,
    version: 1,
    kind: "meta",
    isMultiple: true,
    description: "Tabs.",
    meta: z.object({ label: localizedText }),
  });

/** Throws, as a broken `isEnabled`. */
const failing = () => {
  throw new Error("no session");
};

/** Registers `module` and returns the reason it is defective. */
async function defectOf(module: unknown, slug?: string) {
  const registry = testRegistry(["a.use"]);
  const result = await register(registry, module, slug === undefined ? {} : { slug });
  expect(result.isOk).toBe(false);
  expect(registry.problems()).toHaveLength(1);
  expect(registry.resolve(platformNavigationItems)).toEqual([]);
  return result.isOk ? undefined : result.error;
}

describe("the checks of the host (table Checks of the vault note Module federation)", () => {
  it("registers a module that passes every check", async () => {
    const registry = testRegistry();
    const result = await register(
      registry,
      defineModule({ slug: "notes", version: "1.0.0", platform: "^3.2", plugins: [navigation] }),
    );
    expect(result.isOk).toBe(true);
    expect(registry.problems()).toEqual([]);
    expect(registry.resolve(platformNavigationItems).map(({ meta }) => meta)).toEqual([item]);
  });

  it("module defective: the export is not a module configuration of the module SDK with valid fields", async () => {
    const valid = { slug: "notes", version: "1.0.0", platform: "^3.2" };
    expect(await defectOf({ ...valid }, "notes")).toMatchObject({
      kind: "module_defective",
      modules: ["notes"],
      reason: expect.stringMatching(/not a defineModule result/),
    });
    for (const [field, invalid] of [
      ["slug", "Notes"],
      ["slug", "platform"],
      ["version", "1.0"],
      ["platform", undefined],
      ["isEnabled", true],
      ["plugins", "none"],
      ["plugins", [{ ...navigation }]],
      ["extensionPoints", [{ id: "notes.tabs", version: 1, kind: "meta", isMultiple: true }]],
      ["listeners", [{ event: { id: "notes.opened" } }]],
      ["listeners", [{ event: handoffOpened, load: () => Promise.resolve(() => {}) }]],
      ["listeners", [on(serverEvent("platform.user"), () => Promise.resolve(() => {}))]],
      ["listeners", [on({ ...handoffOpened }, () => Promise.resolve(() => {}))]],
    ] as const) {
      expect(await defectOf(defineModule({ ...valid, [field]: invalid }), "notes")).toMatchObject({
        kind: "module_defective",
      });
    }
  });

  it("module defective: the slug is not the registered slug", async () => {
    const problem = await defectOf(
      defineModule({ slug: "notes", version: "1.0.0", platform: "^3.2" }),
      "x-notes",
    );
    expect(problem?.reason).toMatch(/slug notes is not the registered slug x-notes/);
  });

  it.each(["^3.2", "^3", "~3.2", "3.x", "3.2.1", ">=3.0.0 <4", "^2 || ^3", "*"])(
    "accepts platform 3.2.1 in the range %s",
    async (platform) => {
      const result = await register(
        testRegistry(),
        defineModule({ slug: "notes", version: "1.0.0", platform }),
      );
      expect(result.isOk).toBe(true);
    },
  );

  it.each(["^3.3", "^2", "~3.1", "4.x", "3.2.0", "<3.2.1", ">3.2.1", "^0.3", "not a range"])(
    "module defective: platform 3.2.1 is not in the range %s",
    async (platform) => {
      const problem = await defectOf(defineModule({ slug: "notes", version: "1.0.0", platform }));
      expect(problem?.reason).toMatch(/platform 3.2.1 is not in the range/);
    },
  );

  it("module defective: offered extension points do not start with the module's slug or are not unique", async () => {
    const foreign = defineModule({
      slug: "notes",
      version: "1.0.0",
      platform: "^3",
      extensionPoints: [point("tasks.tabs")],
    });
    expect((await defectOf(foreign))?.reason).toMatch(/tasks.tabs does not start with notes./);
    const twice = defineModule({
      slug: "notes",
      version: "1.0.0",
      platform: "^3",
      extensionPoints: [point("notes.tabs"), point("notes.tabs")],
    });
    expect((await defectOf(twice))?.reason).toMatch(/notes.tabs in version 1 is offered twice/);
  });

  it("module defective: the meta of a plugin does not fit the schema of its extension point", async () => {
    const plugins = [navigation, definePlugin(platformNavigationItems, { meta: { ...item, path: "items" } })];
    const problem = await defectOf(
      defineModule({ slug: "notes", version: "1.0.0", platform: "^3", plugins }),
    );
    expect(problem?.reason).toMatch(/meta of a plugin of platform.navigation.items does not fit its schema/);
  });

  it("module defective: isEnabled throws, of the module or of a plugin, also when it runs again", async () => {
    const module = defineModule({ slug: "notes", version: "1.0.0", platform: "^3", isEnabled: failing });
    expect((await defectOf(module))?.reason).toMatch(/isEnabled threw: Error: no session/);
    const plugin = definePlugin(platformNavigationItems, { meta: item, isEnabled: failing });
    expect(
      (await defectOf(defineModule({ slug: "notes", version: "1.0.0", platform: "^3", plugins: [plugin] })))
        ?.reason,
    ).toMatch(/isEnabled threw/);

    const registry = testRegistry(["notes.use"]);
    const later = definePlugin(platformNavigationItems, {
      meta: item,
      isEnabled: ({ permissions }) => {
        if (!permissions.has("notes.use")) throw new Error("lost");
        return true;
      },
    });
    expect(
      (
        await register(
          registry,
          defineModule({ slug: "notes", version: "1.0.0", platform: "^3", plugins: [later] }),
        )
      ).isOk,
    ).toBe(true);
    expect(registry.resolve(platformNavigationItems)).toHaveLength(1);
    registry.setContext({
      principal: { id: "usr_1", type: "user", displayName: "Ada" },
      tenant: { id: "ten_1", name: "Acme" },
      permissions: [],
    });
    expect(registry.resolve(platformNavigationItems)).toEqual([]);
    expect(registry.problems()).toMatchObject([
      { kind: "module_defective", modules: ["notes"], reason: expect.stringMatching(/lost/) },
    ]);
  });

  it("module defective: a second module with the same slug", async () => {
    const registry = testRegistry();
    const module = defineModule({ slug: "notes", version: "1.0.0", platform: "^3", plugins: [navigation] });
    expect((await register(registry, module)).isOk).toBe(true);
    const second = await register(registry, module, { position: 1 });
    expect(second.isOk ? undefined : second.error.reason).toBe(
      "the registration Module notes at position 1 is refused: the slug notes is already registered",
    );
    expect(registry.resolve(platformNavigationItems)).toHaveLength(1);
  });
});
