import { Button } from "../../components/components/Button.tsx";
import { Field } from "../../components/components/Field.tsx";
import { UiTranslationProvider } from "../../components/providers/UiTranslationProvider.tsx";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { type FormEvent, type JSX, type ReactNode, useState } from "react";
import { fn } from "storybook/test";
import { InHost } from "../../../../test/fixtures/secretStore/InHost.tsx";
import { secretStoreHandlers } from "../../../../test/fixtures/secretStore/secretStoreHandlers.ts";
import type { IDemoModeState } from "../../../interfaces/IDemoModeState.ts";
import type { Language } from "../../../languages.ts";
import { TestPlatformProvider } from "../../../providers/TestPlatformProvider.tsx";
import type { ISecretFieldProps } from "../interfaces/ISecretFieldProps.ts";
import { SecretField } from "./SecretField.tsx";

/** What the host gives every page: the platform object, a query client and the language of the kit. */
function Page({
  language = "en",
  demoMode,
  children,
}: {
  readonly language?: Language;
  readonly demoMode?: IDemoModeState;
  readonly children: ReactNode;
}): JSX.Element {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <TestPlatformProvider language={language} {...(demoMode !== undefined && { demoMode })}>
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
  parameters: { layout: "padded", mockApi: { handlers: { platform: secretStoreHandlers() } } },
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

/** Opens the picker of a story. */
const openPicker: IStory["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: /^GitHub token/u }));
};

/** The folder of a secret source: its folders and secrets; what no reference can name cannot be chosen. */
export const SourceFolder: IStory = {
  args: { value: null, defaultFolder: "/payments/db" },
  play: openPicker,
};

/** The secret source of the folder does not answer. */
export const SourceUnavailable: IStory = {
  args: { value: null, defaultFolder: "/archive" },
  play: openPicker,
};

/** The secret source of the folder refuses the platform. */
export const SourceRefused: IStory = { args: { value: null, defaultFolder: "/locked" }, play: openPicker };

/** A path the secret source does not have. */
export const SourcePathMissing: IStory = {
  args: { value: null, defaultFolder: "/payments/db/gone" },
  play: openPicker,
};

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
        <SecretField value="secret://locked/KEY" />
        <SecretField value="secret://people/PAYROLL_KEY" />
        <SecretField value="not a reference" />
        <SecretField value={null} />
      </div>
    </Page>
  ),
};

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

/** A demo: a secret can be chosen, but the form of a new one gives way to the explanation. */
export const InDemo: IStory = {
  args: { value: null, defaultFolder: "/mcp" },
  render: (args) => (
    <Page
      demoMode={{
        status: "active",
        offFeatures: ["platform.store_secrets"],
        contactUrl: "https://example.com/contact",
      }}
    >
      <ServerForm {...args} />
    </Page>
  ),
};

/** The field in German. */
export const InGerman: IStory = {
  render: (args) => (
    <Page language="de">
      <ServerForm {...args} />
    </Page>
  ),
};
