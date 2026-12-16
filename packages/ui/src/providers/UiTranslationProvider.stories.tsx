import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginScreen } from "../modules/login/components/LoginScreen.tsx";
import { UiTranslationProvider } from "./UiTranslationProvider.tsx";

/** The error the host passes in, in its own language: the provider only sets the kit's texts. */
const HOST_ERRORS: Record<string, string> = {
  en: "This code is not correct.",
  de: "Dieser Code ist nicht korrekt.",
  "de-AT": "Dieser Code ist nicht korrekt.",
  fr: "Ce code n'est pas correct.",
};

const meta: Meta<typeof UiTranslationProvider> = {
  title: "Foundations/UiTranslationProvider",
  component: UiTranslationProvider,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Sets the language of the kit's own texts for everything below it; here a step of the `LoginScreen` with one attempt left. The toolbar's language does not apply below it.",
      },
    },
  },
  args: { language: "de" },
  render: ({ language }) => (
    <UiTranslationProvider language={language}>
      <LoginScreen
        productName="Fundus"
        methods={[{ type: "email-code" }]}
        step={{
          kind: "email-code",
          email: "ada@example.com",
          resendAvailableAt: "2000-01-01T00:00:00Z",
          attemptsRemaining: 1,
        }}
        error={HOST_ERRORS[language]}
      />
    </UiTranslationProvider>
  ),
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const German: IStory = {};

/** A regional tag gets the texts of its language. */
export const AustrianGerman: IStory = { args: { language: "de-AT" } };

/** A language the kit does not have falls back to English. */
export const French: IStory = { args: { language: "fr" } };
