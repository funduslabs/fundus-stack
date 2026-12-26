import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./Accordion.tsx";

const meta: Meta = {
  title: "Navigation/Accordion",
  component: Accordion,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
};

export default meta;
type IStory = StoryObj;

const FAQ = [
  {
    value: "self-hosted",
    question: "Can we run it in our own data centre?",
    answer: "Yes. Every product ships as a container image and needs only PostgreSQL.",
  },
  {
    value: "sso",
    question: "Which identity providers are supported?",
    answer: "Any OpenID Connect provider, including Microsoft Entra ID, Okta and Keycloak.",
  },
  {
    value: "audit",
    question: "Is every decision logged?",
    answer: "Every state change emits an event with tenant, actor and time, ready for your SIEM.",
  },
] as const;

export const Single: IStory = {
  render: () => (
    <Accordion type="single" collapsible defaultValue="sso">
      {FAQ.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};

export const Multiple: IStory = {
  render: () => (
    <Accordion type="multiple" defaultValue={["self-hosted", "audit"]}>
      {FAQ.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};
