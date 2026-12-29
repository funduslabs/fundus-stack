import {
  createFixedText,
  defineModule,
  definePlugin,
  type IModule,
  NeverRecord,
  platformHomeWidgets,
  RECORDING_SELECTORS,
  usePlugin,
} from "@fundusstack/module-sdk";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@fundusstack/module-sdk/components";
import { createTestPlatform, TestPlatformProvider } from "@fundusstack/module-sdk/fakes";
import { hasRecordingMarks } from "@fundusstack/module-sdk/host";
import { createInstance } from "i18next";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TEXTS = {
  remove: "Delete server",
  removeNamed: "Delete {{name}}",
  nested: "$t(remove) now",
  count_one: "One server",
  count_other: "{{count}} servers",
};

const roots: { unmount: () => void }[] = [];

beforeEach(() => vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true));
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

/** The function that marks the texts above. */
function fixedTexts() {
  const i18n = createInstance();
  void i18n.init({ lng: "en", initAsync: false, resources: { en: { translation: TEXTS } } });
  return createFixedText<string>((key, options) => i18n.t(key, options));
}

/** Renders into the page. */
async function mount(element: ReactNode): Promise<HTMLElement> {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  roots.push(root);
  await act(async () => root.render(element));
  return container;
}

/** The texts a recording leaves readable. */
const readable = () =>
  [...document.querySelectorAll(RECORDING_SELECTORS.fixedText)].map(({ textContent }) => textContent);

describe("createFixedText", () => {
  it("marks a text of the translations", async () => {
    const page = await mount(<p>{fixedTexts()("remove")}</p>);
    expect(page.textContent).toBe("Delete server");
    expect(readable()).toEqual(["Delete server"]);
  });

  it.each([
    ["a text with an inserted value", "removeNamed"],
    ["a text that refers to another", "nested"],
    ["a text that depends on a number", "count"],
    ["a value of the API, which is no key", "Billing"],
  ])("does not mark %s", async (_what, key) => {
    await mount(<p>{fixedTexts()(key)}</p>);
    expect(readable()).toEqual([]);
  });

  it("does not mark the option chosen in a field", async () => {
    const page = await mount(
      <Select defaultValue="remove">
        <SelectTrigger aria-label="Action">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="remove">{fixedTexts()("remove")}</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(page.textContent).toContain("Delete server");
    expect(readable()).toEqual([]);
  });
});

describe("NeverRecord", () => {
  it("marks its content and the dialog it opens elsewhere in the page", async () => {
    const page = await mount(
      <NeverRecord>
        <p>{"Secret"}</p>
        <Dialog open>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>{"Client secret"}</DialogTitle>
          </DialogContent>
        </Dialog>
      </NeverRecord>,
    );
    const { neverRecord } = RECORDING_SELECTORS;
    expect(page.querySelector("p")?.closest(neverRecord)).not.toBeNull();
    const dialog = document.querySelector('[role="dialog"]');
    expect(page.contains(dialog)).toBe(false);
    expect(dialog?.matches(neverRecord)).toBe(true);
  });

  it("marks nothing while it is not active, unless one around it is", async () => {
    const inactive = <NeverRecord isActive={false}>{"Text"}</NeverRecord>;
    await mount(inactive);
    expect(document.querySelector(RECORDING_SELECTORS.neverRecord)).toBeNull();
    await mount(<NeverRecord>{inactive}</NeverRecord>);
    expect(document.querySelectorAll(RECORDING_SELECTORS.neverRecord)).toHaveLength(2);
  });
});

/** A module with a card on the overview. */
function moduleOf(fields: Pick<IModule, "slug" | "hasRecordingMarks">): IModule {
  return defineModule({
    version: "1.0.0",
    platform: "*",
    plugins: [definePlugin(platformHomeWidgets, { load: async () => () => <p>{"Card"}</p> })],
    ...fields,
  });
}

describe("hasRecordingMarks", () => {
  it("is only true for a module that says so and is not a customer's", () => {
    expect(hasRecordingMarks(moduleOf({ slug: "notes", hasRecordingMarks: true }))).toBe(true);
    expect(hasRecordingMarks(moduleOf({ slug: "notes" }))).toBe(false);
    expect(hasRecordingMarks(moduleOf({ slug: "x-notes", hasRecordingMarks: true }))).toBe(false);
    expect(hasRecordingMarks({ slug: "notes", hasRecordingMarks: true })).toBe(false);
  });

  it.each([
    [true, 0],
    [undefined, 1],
  ])("with %s, the plugin of the module has %d marks to never record it", async (marks, count) => {
    const test = createTestPlatform({ module: { slug: "host" } });
    await test.register(moduleOf({ slug: "notes", ...(marks && { hasRecordingMarks: marks }) }));
    function Overview() {
      return usePlugin(platformHomeWidgets).map(({ key, Component }) => (
        <div key={key}>
          <Component />
        </div>
      ));
    }
    const page = await mount(
      <TestPlatformProvider platform={test}>
        <Overview />
      </TestPlatformProvider>,
    );
    await vi.waitFor(() => expect(page.textContent).toBe("Card"));
    expect(page.querySelectorAll(RECORDING_SELECTORS.neverRecord)).toHaveLength(count);
  });
});
