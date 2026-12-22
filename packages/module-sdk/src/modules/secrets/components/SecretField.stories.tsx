// oxlint-disable-next-line import/no-unassigned-import -- the stylesheet of the UI kit, as the host loads it
import "@fundusstack/ui/styles.css";
import { Button, Field, UiTranslationProvider } from "@fundusstack/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useSearch,
} from "@tanstack/react-router";
import { http, HttpResponse } from "msw";
import { type FormEvent, type JSX, type ReactNode, useState } from "react";
import { fn } from "storybook/test";
import { secretStoreHandlers } from "../../../../test/fixtures/secretStore/secretStoreHandlers.ts";
import type { Language } from "../../../languages.ts";
import { TestPlatformProvider } from "../../../providers/TestPlatformProvider.tsx";
import type { ISecretFieldProps } from "../interfaces/ISecretFieldProps.ts";
import { SecretField } from "./SecretField.tsx";

/** What the host gives every page: the platform object, a query client and the language of the kit. */
function Page({
  language = "en",
  children,
}: {
  readonly language?: Language;
  readonly children: ReactNode;
}): JSX.Element {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <TestPlatformProvider language={language}>
      <QueryClientProvider client={queryClient}>
        <UiTranslationProvider language={language}>{children}</UiTranslationProvider>
      </QueryClientProvider>
    </TestPlatformProvider>
  );
}

/** The args of the stories: those of the field, and what the form around it reports. */
interface IArgs extends ISecretFieldProps {
  readonly onSubmit: () => void;
}

/** A form of a product with the field, which keeps the reference. */
function ServerForm({ onSubmit, ...args }: IArgs): JSX.Element {
  const [value, setValue] = useState(args.value);
  function handleChange(next: string | null): void {
    setValue(next);
    args.onChange?.(next);
  }
  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    onSubmit();
  }
  return (
    <form onSubmit={handleSubmit} className="flex max-w-full flex-col items-start gap-4 p-4">
      <Field
        label="GitHub token"
        description="The gateway signs in to GitHub with it."
        required={args.required ?? false}
      >
        <SecretField {...args} value={value} onChange={handleChange} />
      </Field>
      <Button type="submit">Save</Button>
    </form>
  );
}

const meta: Meta<IArgs> = {
  title: "Secrets/SecretField",
  args: {
    value: "secret://mcp/GITHUB_TOKEN",
    onChange: fn(),
    onSubmit: fn(),
    suggestedName: "NEW_TOKEN",
  },
  parameters: { mockApi: { handlers: { platform: secretStoreHandlers() } } },
  render: (args) => (
    <Page>
      <ServerForm {...args} />
    </Page>
  ),
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A chosen secret; the user searches, browses the folders or creates another one. */
export const Default: IStory = {};

/** A secret on a level inside a secret source, which the platform does not list as a folder. */
export const InSource: IStory = { args: { value: "secret://payments/db/eu/REPLICA_TOKEN" } };

/** No secret is chosen yet: the picker opens at `defaultFolder`. */
export const Empty: IStory = { args: { value: null, defaultFolder: "/mcp" } };

/** Without `defaultFolder` the picker opens at the root, with the folders that lead to usable secrets. */
export const EmptyAtRoot: IStory = { args: { value: null } };

/** A required secret can be changed but not removed. */
export const Required: IStory = { args: { required: true } };

/** The secret cannot be changed. */
export const Disabled: IStory = { args: { disabled: true } };

/** Without `onChange`, a chip with the status of the secret; it links to a secret the user may list. */
export const Display: IStory = {
  render: () => (
    <Page>
      <div className="flex flex-col items-start gap-2">
        <SecretField value="secret://mcp/GITHUB_TOKEN" />
        <SecretField value="secret://payments/db/DATABASE_PASSWORD" />
        <SecretField value="secret://payments/db/eu/REPLICA_TOKEN" />
        <SecretField value="secret://mcp/DELETED_TOKEN" />
        <SecretField value="secret://archive/OLD_TOKEN" />
        <SecretField value="secret://people/PAYROLL_KEY" />
        <SecretField value="not a reference" />
        <SecretField value={null} />
      </div>
    </Page>
  ),
};

/** The page of a secret, in the place of the host's. */
function SecretPage(): JSX.Element {
  const search: Record<string, unknown> = useSearch({ strict: false });
  return <h1>{`Secret ${String(search["reference"])}`}</h1>;
}

/** The page of a product with the field. */
function ServerPage(): JSX.Element {
  return <SecretField value="secret://mcp/GITHUB_TOKEN" />;
}

/** The host's router with a page that shows a secret. */
function InHost(): JSX.Element {
  const [router] = useState(() => {
    const rootRoute = createRootRoute();
    const getParentRoute = () => rootRoute;
    const server = createRoute({ getParentRoute, path: "/mcp-gateway/servers", component: ServerPage });
    const secret = createRoute({ getParentRoute, path: "/secrets", component: SecretPage });
    return createRouter({
      routeTree: rootRoute.addChildren([server, secret]),
      history: createMemoryHistory({ initialEntries: ["/mcp-gateway/servers"] }),
    });
  });
  return <RouterProvider router={router} />;
}

/** In the host, the chip opens the page of the secret without loading the host again. */
export const LinkInHost: IStory = {
  render: () => (
    <Page>
      <InHost />
    </Page>
  ),
};

/** The platform does not answer: the chip shows only the reference, the picker the reason. */
export const PlatformUnavailable: IStory = {
  parameters: {
    mockApi: {
      handlers: {
        platform: [http.get("*/api/platform/v1/*", () => new HttpResponse(null, { status: 503 }))],
      },
    },
  },
};

/** The field in German. */
export const InGerman: IStory = {
  render: (args) => (
    <Page language="de">
      <ServerForm {...args} />
    </Page>
  ),
};
