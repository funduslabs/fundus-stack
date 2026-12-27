import type { Meta, StoryObj } from "@storybook/react-vite";
import { Logo } from "./Logo.tsx";

/** An SVG as a data URL, so the stories load nothing. */
function svgUrl(width: number, height: number, content: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${content}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const mark = (fill: string): string => `<path d="M8 56 32 8l24 48-24-16z" fill="${fill}"/>`;
const wordmark = (fill: string): string =>
  `${mark(fill)}<path d="M80 16h40v8H80zm0 24h40v8H80zm56-24h40v8h-40zm0 24h40v8h-40zm56-24h40v8h-40zm0 24h40v8h-40z" fill="${fill}"/>`;

const meta: Meta<typeof Logo> = {
  title: "Components/Logo",
  component: Logo,
  args: { name: "Kestrel Logistics", size: "lg" },
  argTypes: {
    size: { control: "inline-radio", options: ["md", "lg", "xl"] },
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Square: IStory = { args: { src: svgUrl(64, 64, mark("#1f4b99")) } };

/** With a background of its own, as the icon of an app: no box around it. */
export const WithOwnBackground: IStory = {
  args: { src: svgUrl(64, 64, `<rect width="64" height="64" rx="12" fill="#1f6f63"/>${mark("#ffffff")}`) },
};

/** Whole, not cropped: the width follows the proportions up to a limit. */
export const Wide: IStory = { args: { src: svgUrl(248, 64, wordmark("#1f4b99")) } };

/** Wider than the limit: smaller, but still whole. */
export const VeryWide: IStory = {
  args: { src: svgUrl(640, 64, `<rect y="24" width="640" height="16" fill="#1f4b99"/>`) },
};

/** A white logo is hard to see on the light grey: such an organization uploads a darker version. */
export const VeryLight: IStory = {
  args: { src: svgUrl(248, 64, wordmark("#ffffff")) },
};

/** Without a logo: the initials. */
export const Missing: IStory = {};

/** A logo that cannot be loaded: the initials. */
export const Broken: IStory = { args: { src: "data:image/png;base64,AAAA" } };

/** Next to the name as text, which is read once. */
export const NextToName: IStory = {
  render: ({ name }) => (
    <div className="flex items-center gap-2 text-fg">
      <Logo name={name} src={svgUrl(64, 64, mark("#1f4b99"))} isDecorative />
      <span>{name}</span>
    </div>
  ),
};

export const Sizes: IStory = {
  render: ({ name }) => (
    <div className="flex items-center gap-3">
      {(["md", "lg", "xl"] as const).map((size) => (
        <Logo key={size} name={name} size={size} src={svgUrl(248, 64, wordmark("#1f4b99"))} />
      ))}
    </div>
  ),
};
