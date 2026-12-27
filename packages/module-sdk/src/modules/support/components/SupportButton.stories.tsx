import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState, useSyncExternalStore } from "react";
import { platformSupport } from "../../../extensionPoints/platformSupport.ts";
import type { Language } from "../../../languages.ts";
import { TestPlatformProvider } from "../../../providers/TestPlatformProvider.tsx";
import { createTestPlatform } from "../../../services/createTestPlatform.ts";
import { defineModule } from "../../../services/defineModule.ts";
import { definePlugin } from "../../../services/definePlugin.ts";
import { usePlatformRuntime } from "../../../hooks/usePlatformRuntime.ts";
import { Button } from "../../components/components/Button.tsx";
import { UiTranslationProvider } from "../../components/providers/UiTranslationProvider.tsx";
import { useSupport } from "../hooks/useSupport.ts";
import type { ISupportButtonProps } from "../interfaces/ISupportButtonProps.ts";
import { SupportButton } from "./SupportButton.tsx";

/** The args of the stories: those of the button, and how the installation gives help. */
interface IArgs extends ISupportButtonProps {
  readonly supportUrl?: string;
  readonly hasModule: boolean;
  readonly language: Language;
}

/** A module that provides the help. */
const helpDesk = defineModule({
  slug: "help-desk",
  version: "1.0.0",
  platform: "^0",
  plugins: [definePlugin(platformSupport, { load: async () => () => null })],
});

/** The button, a place that opens the help itself, and the request the host would show in its dialog. */
function Content({ subject, message, children }: ISupportButtonProps): JSX.Element {
  const support = useSupport();
  const store = usePlatformRuntime().support;
  const request = useSyncExternalStore(store.subscribe, store.get);
  return (
    <div className="flex flex-col items-start gap-4">
      <SupportButton subject={subject} message={message}>
        {children}
      </SupportButton>
      {support.isAvailable ? (
        <Button onClick={() => support.open({ subject: "Opened by the page" })}>Open Help</Button>
      ) : (
        <p>No help here</p>
      )}
      <p>{`Dialog: ${request === undefined ? "closed" : JSON.stringify(request)}`}</p>
    </div>
  );
}

/** What the host gives every page: the platform with the help of the installation, and the language. */
function Page({ supportUrl, hasModule, language, ...button }: IArgs): JSX.Element {
  const [platform] = useState(() => {
    const test = createTestPlatform({ language, ...(supportUrl !== undefined && { supportUrl }) });
    if (hasModule) void test.register(helpDesk);
    return test;
  });
  return (
    <TestPlatformProvider platform={platform}>
      <UiTranslationProvider language={language}>
        <Content {...button} />
      </UiTranslationProvider>
    </TestPlatformProvider>
  );
}

const meta: Meta<IArgs> = {
  title: "Support/SupportButton",
  args: {
    subject: "Import failed",
    message: "Import 42 stopped.\nWhat can we do?",
    hasModule: false,
    language: "en",
  },
  parameters: { layout: "padded" },
  render: (args) => <Page {...args} />,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A module provides the help: a click opens the dialog of the host. */
export const WithModule: IStory = { args: { hasModule: true, supportUrl: "mailto:it-help@example.com" } };

/** The installation names a mail address: the mail starts with the subject and the text. */
export const WithMail: IStory = { args: { supportUrl: "mailto:it-help@example.com" } };

/** The mail address has a subject of its own, which stays. */
export const WithMailSubject: IStory = {
  args: { supportUrl: "mailto:it-help@example.com?Subject=Fundus" },
};

/** The installation names a chat: the link stays as it is. */
export const WithChat: IStory = {
  args: { supportUrl: "https://teams.example.com/l/chat/0/0?users=it-help@example.com" },
};

/** The installation offers no help: the button renders nothing. */
export const WithoutSupport: IStory = {};

/** A label of the page. */
export const OwnLabel: IStory = {
  args: { supportUrl: "mailto:it-help@example.com", children: "Ask for More" },
};

/** The button in German. */
export const InGerman: IStory = { args: { supportUrl: "mailto:it-help@example.com", language: "de" } };
