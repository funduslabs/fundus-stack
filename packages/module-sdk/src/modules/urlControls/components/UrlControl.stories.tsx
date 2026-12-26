import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import { fn } from "storybook/test";
import { Field } from "../../components/components/Field.tsx";
import type { IUrlControlProps } from "../interfaces/IUrlControlProps.ts";
import { UrlControl } from "./UrlControl.tsx";

const SOURCES = [{ id: "partners", title: "Partner systems" }] as const;

const ADDRESSES = [
  {
    url: "https://partners.example.com/orders",
    name: "Orders",
    description: "The order system in Hamburg",
    canBeChosen: true,
  },
  { url: "https://partners.example.com/stock", name: "Stock", canBeChosen: true },
  {
    url: "https://partners.example.com/archive",
    name: "Archive",
    description: "Switched off",
    canBeChosen: false,
  },
] as const;

/** A field that keeps the URL and the source the user chooses. */
function UrlForm(args: IUrlControlProps): JSX.Element {
  const [value, setValue] = useState(args.value);
  const [sourceId, setSourceId] = useState(args.sourceId ?? null);
  const [addressUrl, setAddressUrl] = useState(args.addressUrl ?? null);
  function handleValueChange(next: string): void {
    setValue(next);
    args.onValueChange(next);
  }
  function handleSourceChange(next: string | null): void {
    setSourceId(next);
    args.onSourceChange?.(next);
  }
  function handleAddressSelect(url: string): void {
    setValue(url);
    setAddressUrl(url);
    args.onAddressSelect?.(url);
  }
  return (
    <Field label="URL" description="The system the platform calls." required>
      <UrlControl
        {...args}
        value={value}
        onValueChange={handleValueChange}
        sourceId={sourceId}
        onSourceChange={handleSourceChange}
        addressUrl={addressUrl}
        onAddressSelect={handleAddressSelect}
      />
    </Field>
  );
}

const meta: Meta<typeof UrlControl> = {
  title: "Forms/UrlControl",
  component: UrlControl,
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
  args: {
    value: "https://orders.example.com",
    onValueChange: fn(),
    sources: SOURCES,
    onSourceChange: fn(),
    addresses: ADDRESSES,
    onAddressSelect: fn(),
  },
  render: (args) => <UrlForm {...args} />,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A custom URL, with a source to switch to. */
export const Default: IStory = {};

/** Without a source: a plain URL input. */
export const WithoutSource: IStory = {
  args: { value: "", sources: [], placeholder: "https://example.com" },
};

/** An address of the source, with the link to where it is managed. */
export const Address: IStory = {
  args: {
    value: "https://partners.example.com/orders",
    sourceId: "partners",
    addressUrl: "https://partners.example.com/orders",
    manageHref: "/partners/orders",
  },
};

/** The source is chosen, but no address yet. */
export const NoAddress: IStory = { args: { value: "", sourceId: "partners" } };

/** The address can no longer be chosen. */
export const Unavailable: IStory = {
  args: {
    value: "https://partners.example.com/archive",
    sourceId: "partners",
    addressUrl: "https://partners.example.com/archive",
    problem: "unavailable",
  },
};

/** The source does not have the address any more. */
export const Missing: IStory = {
  args: { value: "https://partners.example.com/gone", sourceId: "partners", problem: "missing" },
};

/** The URL cannot be changed. */
export const Disabled: IStory = {
  args: {
    value: "https://partners.example.com/orders",
    sourceId: "partners",
    addressUrl: "https://partners.example.com/orders",
    disabled: true,
  },
};

/** The control in German. */
export const InGerman: IStory = {
  args: { value: "https://partners.example.com/gone", sourceId: "partners", problem: "missing" },
  globals: { language: "de" },
};
