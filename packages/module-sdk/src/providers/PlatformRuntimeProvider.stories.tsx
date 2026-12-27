import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, type ReactNode, useState } from "react";
import { handoffOpened, handoffOpenRequested, userDeleted } from "../../test/fixtures/handoff/events.ts";
import { createPlatform } from "../host/createPlatform.ts";
import { useEvent } from "../hooks/useEvent.ts";
import { usePublish } from "../hooks/usePublish.ts";
import type { ITestPlatform } from "../interfaces/ITestPlatform.ts";
import { PlatformProvider } from "../PlatformContext.tsx";
import { createTestPlatform } from "../services/createTestPlatform.ts";
import { PlatformRuntimeProvider } from "./PlatformRuntimeProvider.tsx";

/** Publishes `handoffOpenRequested` and `handoffOpened` from a button, and shows the results. */
function Publisher(): JSX.Element {
  const publish = usePublish();
  const [results, setResults] = useState<string[]>([]);
  const send = (event: typeof handoffOpened) => {
    const result = publish(event, { handoffId: "hnd_1" });
    setResults((previous) => [...previous, result.isOk ? "ok" : result.error.code]);
  };
  return (
    <>
      <button type="button" onClick={() => send(handoffOpenRequested)}>
        request
      </button>
      <button type="button" onClick={() => send(handoffOpened)}>
        emit
      </button>
      <output aria-label="Results">{results.join(",")}</output>
    </>
  );
}

/** Receives both browser events and the server event. */
function Receiver({ onSeen }: { readonly onSeen: (seen: string) => void }): null {
  useEvent(handoffOpenRequested, ({ handoffId }) => onSeen(`requested:${handoffId}`));
  useEvent(handoffOpened, ({ handoffId }) => onSeen(`opened:${handoffId}`));
  useEvent(userDeleted, ({ data, tenantId }) => onSeen(`deleted:${data.userId}@${tenantId}`));
  return null;
}

/** A handler that throws on every event. */
function Failing(): null {
  useEvent(handoffOpened, () => {
    throw new Error("boom");
  });
  return null;
}

/** Renders `children` as the module `slug`, on the page of `test`, as the host renders every module. */
function As({
  test,
  slug,
  children,
}: {
  readonly test: ITestPlatform;
  readonly slug: string;
  readonly children: ReactNode;
}): JSX.Element {
  const [platform] = useState(() =>
    createPlatform({
      principal: { id: "usr_test", type: "user", displayName: "Test User" },
      tenant: { id: "ten_test", name: "Test organization" },
      module: { slug, name: slug, version: "1.0.0" },
      permissions: [],
      toast: () => {},
    }),
  );
  return (
    <PlatformRuntimeProvider runtime={test.runtime}>
      <PlatformProvider platform={platform}>{children}</PlatformProvider>
    </PlatformRuntimeProvider>
  );
}

/** Emits `platform.user.deleted` in the test tenant and in another one. */
function Emitters({ test }: { readonly test: ITestPlatform }): JSX.Element {
  return (
    <>
      <button
        type="button"
        onClick={() => void test.emit({ type: "platform.user.deleted", data: { userId: "usr_9" } })}
      >
        Emit platform.user.deleted
      </button>
      <button
        type="button"
        onClick={() =>
          void test.emit({ type: "platform.user.deleted", data: { userId: "usr_8" }, tenantId: "ten_x" })
        }
      >
        Emit platform.user.deleted of another tenant
      </button>
    </>
  );
}

/** A labelled list of entries. */
function Entries({
  label,
  entries,
}: {
  readonly label: string;
  readonly entries: readonly string[];
}): JSX.Element {
  return (
    <ul aria-label={label}>
      {entries.map((entry) => (
        <li key={entry}>{entry}</li>
      ))}
    </ul>
  );
}

/** The args of the page. */
interface IArgs {
  /** The module that publishes from its buttons. */
  readonly publisher: string;
  /** Whether mcp-gateway also has a handler that throws. */
  readonly hasFailingHandler: boolean;
}

/**
 * A page with two modules on one runtime: `publisher` publishes, mcp-gateway
 * receives. The test publishes and emits from the buttons above them.
 */
function Page({ publisher, hasFailingHandler }: IArgs): JSX.Element {
  const [test] = useState(() => createTestPlatform());
  const [seen, setSeen] = useState<readonly string[]>([]);
  const [isReceiving, setIsReceiving] = useState(true);
  const [sent, setSent] = useState(0);
  const [errors, setErrors] = useState<readonly unknown[]>([]);
  const publish = () => {
    const handoffId = `hnd_${sent + 1}`;
    setSent(sent + 1);
    test.publish(handoffOpened, { handoffId });
    setErrors([...test.errors]);
  };
  const onSeen = (entry: string) => setSeen((previous) => [...previous, entry]);
  return (
    <>
      <button type="button" onClick={publish}>
        Publish handoff.opened as handoff
      </button>
      <Emitters test={test} />
      <button type="button" onClick={() => setIsReceiving(!isReceiving)}>
        {isReceiving ? "Unmount the receiver" : "Mount the receiver"}
      </button>
      <As test={test} slug={publisher}>
        <Publisher />
      </As>
      {isReceiving ? (
        <As test={test} slug="mcp-gateway">
          {hasFailingHandler ? <Failing /> : null}
          <Receiver onSeen={onSeen} />
        </As>
      ) : null}
      <Entries label="Received" entries={seen} />
      <Entries label="Errors" entries={errors.map(String)} />
    </>
  );
}

const meta: Meta<IArgs> = {
  title: "Host/PlatformRuntimeProvider",
  parameters: { layout: "padded" },
  args: { publisher: "x-costs", hasFailingHandler: false },
  render: (args) => <Page {...args} />,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Another module publishes: anyone may publish an accepted event, nobody but its owner an emitted one. */
export const AnotherModule: IStory = {};

/** The owner of `handoff.opened` publishes it. */
export const OwnerOfTheEvent: IStory = { args: { publisher: "handoff" } };

/** A handler of mcp-gateway throws, which affects nobody else. */
export const FailingHandler: IStory = { args: { hasFailingHandler: true } };
