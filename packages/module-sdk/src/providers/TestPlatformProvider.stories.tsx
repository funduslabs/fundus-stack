import type { Meta, StoryObj } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { type JSX, useEffect, useState } from "react";
import { handoffOpened, handoffOpenRequested, userDeleted } from "../../test/fixtures/handoff/events.ts";
import { shown } from "../../test/fixtures/mcpGateway/listeners/showHandoff.ts";
import mcpGateway from "../../test/fixtures/mcpGateway/module.ts";
import { platformNavigationItems } from "../extensionPoints/platformNavigationItems.ts";
import { useEvent } from "../hooks/useEvent.ts";
import { useLanguage } from "../hooks/useLanguage.ts";
import { usePlugin } from "../hooks/usePlugin.ts";
import { usePublish } from "../hooks/usePublish.ts";
import { useTheme } from "../hooks/useTheme.ts";
import type { ITestPlatform } from "../interfaces/ITestPlatform.ts";
import type { Language } from "../languages.ts";
import { usePlatform } from "../PlatformContext.tsx";
import { createTestPlatform } from "../services/createTestPlatform.ts";
import { TestPlatformProvider } from "./TestPlatformProvider.tsx";

/** The module brings its own texts, in every language. */
const GREETINGS = { en: "Hello", de: "Hallo" } as const;

/** A module component that greets the user in their language and theme. */
function Greeting(): JSX.Element {
  const { principal, permissions } = usePlatform();
  const language = useLanguage();
  const theme = useTheme();
  return (
    <p>
      {`${GREETINGS[language]} ${principal.displayName} (${theme})`}
      {permissions.has("sample.approve") ? " (approver)" : ""}
    </p>
  );
}

/** The navigation of every enabled module, and whether the module under test may approve. */
function Navigation(): JSX.Element {
  const items = usePlugin(platformNavigationItems);
  const { permissions } = usePlatform();
  return (
    <>
      <ul aria-label="Navigation">
        {items.map(({ key, meta }) => (
          <li key={key}>{meta.label.en}</li>
        ))}
      </ul>
      <p>{permissions.has("mcp-gateway.approve_servers") ? "may approve" : "may not approve"}</p>
    </>
  );
}

/** Asks handoff to open a handoff, and shows the users deleted on the realtime channel. */
function Handoffs(): JSX.Element {
  const publish = usePublish();
  const [deleted, setDeleted] = useState<readonly string[]>([]);
  useEvent(userDeleted, ({ data }) => setDeleted((previous) => [...previous, data.userId]));
  return (
    <>
      <button type="button" onClick={() => publish(handoffOpenRequested, { handoffId: "hnd_1" })}>
        open
      </button>
      <output aria-label="Deleted users">{deleted.join(",")}</output>
    </>
  );
}

/** The args of the stories: what the test changes while the module is on screen. */
interface IArgs {
  readonly language: Language;
  readonly theme: "light" | "dark";
  readonly permissions: readonly string[];
}

/** Passes the args to the test platform, as the host passes a change of the user's preferences or access. */
function useArgsOf(test: ITestPlatform, { language, theme, permissions }: IArgs): void {
  useEffect(() => test.setLanguage(language), [test, language]);
  useEffect(() => test.setTheme(theme), [test, theme]);
  useEffect(() => test.setPermissions(permissions), [test, permissions]);
}

/** A test platform created once, with the args applied as they change. */
function Preferences(args: IArgs): JSX.Element {
  const [test] = useState(() => createTestPlatform());
  useArgsOf(test, args);
  return (
    <TestPlatformProvider platform={test}>
      <Greeting />
    </TestPlatformProvider>
  );
}

/** The test platform with mcp-gateway registered, from the story's loader. */
function Registered({ test, ...args }: IArgs & { readonly test: ITestPlatform }): JSX.Element {
  useArgsOf(test, args);
  return (
    <TestPlatformProvider platform={test}>
      <Navigation />
    </TestPlatformProvider>
  );
}

/** What the test platform recorded, read again every 50 ms: the listener of mcp-gateway runs on its own time. */
function Recorded({ test }: { readonly test: ITestPlatform }): JSX.Element {
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((tick) => tick + 1), 50);
    return () => clearInterval(interval);
  }, []);
  return (
    <dl>
      <dt>Published</dt>
      <dd>{test.published.map(({ publisher, event }) => `${publisher}: ${event}`).join("; ")}</dd>
      <dt>Requests</dt>
      <dd>{test.requests.map((request) => new URL(request.url).pathname).join("; ")}</dd>
      <dt>Shown handoffs</dt>
      <dd>
        {shown
          .map(({ handoffId, module, servers }) => `${handoffId} by ${module}: ${JSON.stringify(servers)}`)
          .join("; ")}
      </dd>
    </dl>
  );
}

/** The test publishes and emits from its buttons; the module publishes from its own. */
function Events({ test }: { readonly test: ITestPlatform }): JSX.Element {
  return (
    <>
      <button type="button" onClick={() => test.publish(handoffOpened, { handoffId: "hnd_7" })}>
        Publish handoff.opened
      </button>
      <button
        type="button"
        onClick={() => void test.emit({ type: "platform.user.deleted", data: { userId: "usr_9" } })}
      >
        Emit platform.user.deleted
      </button>
      <TestPlatformProvider platform={test}>
        <Handoffs />
      </TestPlatformProvider>
      <Recorded test={test} />
    </>
  );
}

/** A test platform of mcp-gateway with the module registered, created anew for every story. */
async function loadMcpGateway(): Promise<{ test: ITestPlatform }> {
  shown.length = 0;
  const test = createTestPlatform({ module: { slug: "mcp-gateway" }, platformVersion: "0.5.0" });
  await test.register(mcpGateway, { name: "MCP Gateway" });
  return { test };
}

const meta: Meta<IArgs> = {
  title: "Testing/TestPlatformProvider",
  args: { language: "en", theme: "light", permissions: [] },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A module component with the platform of the provider, created from its props. */
export const FromProps: IStory = {
  render: () => (
    <TestPlatformProvider language="de" theme="dark" permissions={["sample.approve"]}>
      <Greeting />
    </TestPlatformProvider>
  ),
};

/** The language and the theme change without a reload. */
export const ChangingPreferences: IStory = {
  render: (args) => <Preferences {...args} />,
};

/** `isEnabled` of mcp-gateway runs again when the permissions change, and the children render anew. */
export const ChangingPermissions: IStory = {
  loaders: [loadMcpGateway],
  render: (args, { loaded }) => <Registered {...args} test={(loaded as { test: ITestPlatform }).test} />,
};

/** Events in both directions: the test publishes and emits, the module publishes and fetches. */
export const BothDirections: IStory = {
  args: { permissions: ["mcp-gateway.use"] },
  loaders: [
    async () => {
      const loaded = await loadMcpGateway();
      loaded.test.setPermissions(["mcp-gateway.use"]);
      return loaded;
    },
  ],
  parameters: {
    mockApi: {
      handlers: [http.get("/api/mcp-gateway/v1/servers", () => HttpResponse.json({ data: ["srv_1"] }))],
    },
  },
  render: (_args, { loaded }) => <Events test={(loaded as { test: ITestPlatform }).test} />,
};
