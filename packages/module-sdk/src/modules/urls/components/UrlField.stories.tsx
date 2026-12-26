import { Button } from "../../components/components/Button.tsx";
import { Field } from "../../components/components/Field.tsx";
import { UiTranslationProvider } from "../../components/providers/UiTranslationProvider.tsx";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type FormEvent, type JSX, useRef, useState } from "react";
import { fn } from "storybook/test";
import {
  partners,
  partnersFailure,
  partnersHandler,
  warehouses,
} from "../../../../test/fixtures/urlSources/partners.ts";
import type { IModule } from "../../../interfaces/IModule.ts";
import type { Language } from "../../../languages.ts";
import { TestPlatformProvider } from "../../../providers/TestPlatformProvider.tsx";
import { createTestPlatform } from "../../../services/createTestPlatform.ts";
import { useUrlSource } from "../hooks/useUrlSource.ts";
import type { IUrlFieldProps } from "../interfaces/IUrlFieldProps.ts";
import { UrlField } from "./UrlField.tsx";

/** The args of the stories: those of the field, and the page around it. */
interface IArgs extends IUrlFieldProps {
  readonly modules: readonly IModule[];
  readonly language: Language;
}

/** A form of a product with the field, which keeps the URL and moves the focus to a missing one. */
function SystemForm({ modules: _modules, language: _language, ...args }: IArgs): JSX.Element {
  const [value, setValue] = useState(args.value);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const field = useRef<HTMLElement>(null);
  const source = useUrlSource(value);
  const isMissing = hasSubmitted && value === "";
  function handleChange(next: string): void {
    setValue(next);
    args.onChange(next);
  }
  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    setHasSubmitted(true);
    if (value === "") field.current?.focus();
  }
  return (
    <form noValidate onSubmit={handleSubmit} className="flex max-w-lg flex-col gap-4 p-4">
      <Field
        label="URL"
        description="The system the platform calls."
        required
        {...(isMissing && { error: "Enter a URL." })}
      >
        <UrlField {...args} ref={field} value={value} onChange={handleChange} />
      </Field>
      <p>
        {source?.isClientCertificateRequired
          ? `${source.title}: client certificate required`
          : "No client certificate required"}
      </p>
      <Button type="submit">Save</Button>
    </form>
  );
}

/** What the host gives every page: the platform, the modules, a query client and the language. */
function Page(args: IArgs): JSX.Element {
  const { modules, language } = args;
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  const [platform] = useState(() => {
    const test = createTestPlatform({ language, fetch: (request) => globalThis.fetch(request) });
    for (const module of modules) void test.register(module);
    return test;
  });
  return (
    <TestPlatformProvider platform={platform}>
      <QueryClientProvider client={queryClient}>
        <UiTranslationProvider language={language}>
          <SystemForm {...args} />
        </UiTranslationProvider>
      </QueryClientProvider>
    </TestPlatformProvider>
  );
}

const meta: Meta<IArgs> = {
  title: "URLs/UrlField",
  args: { value: "", onChange: fn(), modules: [partners], language: "en" },
  parameters: { layout: "padded", mockApi: { handlers: { platform: [partnersHandler()] } } },
  render: (args) => <Page {...args} />,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Nothing is entered yet: a custom URL, with a source to switch to. */
export const Default: IStory = {};

/** No module offers addresses: a plain URL input. */
export const WithoutSource: IStory = { args: { value: "https://orders.example.com", modules: [] } };

/** A saved URL that no source has. */
export const CustomUrl: IStory = { args: { value: "https://orders.example.com" } };

/** A saved URL that is an address of the source. */
export const Address: IStory = { args: { value: "https://partners.example.com/orders" } };

/** The same address, saved with a trailing slash. */
export const AddressWithSlash: IStory = { args: { value: "https://partners.example.com/orders/" } };

/** A saved address that can no longer be chosen. */
export const Unavailable: IStory = { args: { value: "https://partners.example.com/archive" } };

/** A saved URL that belongs to the source, which no longer has an address with it. */
export const Missing: IStory = { args: { value: "https://partners.example.com/gone" } };

/** A URL below an address is a custom URL that leads to the same system. */
export const BelowAddress: IStory = { args: { value: "https://partners.example.com/orders/v2" } };

/** The source cannot load its addresses: a plain URL input. */
export const SourceFails: IStory = {
  args: { value: "https://partners.example.com/orders" },
  parameters: { mockApi: { handlers: { platform: [partnersFailure()] } } },
};

/** The source loads something else than addresses: a plain URL input. */
export const SourceInvalid: IStory = {
  args: { value: "https://partners.example.com/orders" },
  parameters: { mockApi: { handlers: { platform: [partnersHandler({ addresses: [{ name: "Orders" }] })] } } },
};

/** The source has no address yet, so there is nothing to choose. */
export const SourceEmpty: IStory = {
  args: { value: "https://orders.example.com" },
  parameters: { mockApi: { handlers: { platform: [partnersHandler({ addresses: [] })] } } },
};

/** Two modules offer addresses. */
export const TwoSources: IStory = {
  args: { value: "https://bremen.example.com", modules: [partners, warehouses] },
};

/** The URL cannot be changed. */
export const Disabled: IStory = { args: { value: "https://partners.example.com/orders", disabled: true } };

/** The field in German. */
export const InGerman: IStory = { args: { value: "https://partners.example.com/gone", language: "de" } };
