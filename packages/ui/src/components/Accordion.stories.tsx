import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./Accordion.tsx";

const meta = {
  title: "Navigation/Accordion",
  component: Accordion,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
} satisfies Meta;

export default meta;
type Story = StoryObj;

const faq = [
  {
    value: "self-hosted",
    question: "Can we run it in our own data centre?",
    answer: "Yes. Every product ships as a container image and needs only PostgreSQL.",
  },
  {
    value: "sso",
    question: "Which identity providers are supported?",
    answer: "Any OpenID Connect or SAML provider, including Microsoft Entra ID, Okta and ADFS.",
  },
  {
    value: "audit",
    question: "Is every decision logged?",
    answer: "Every state change emits an event with tenant, actor and time, ready for your SIEM.",
  },
];

export const Single: Story = {
  render: () => (
    <Accordion type="single" collapsible defaultValue="sso">
      {faq.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};

export const Multiple: Story = {
  render: () => (
    <Accordion type="multiple" defaultValue={["self-hosted", "audit"]}>
      {faq.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};
