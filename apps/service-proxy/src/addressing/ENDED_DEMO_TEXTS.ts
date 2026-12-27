import type { IEndedDemo } from "./interfaces/IEndedDemo.ts";

/** The texts of the page at the address of an ended demo; `date` is the language of its date. */
export const ENDED_DEMO_TEXTS: Readonly<
  Record<
    IEndedDemo["locale"],
    {
      readonly date: string;
      readonly title: string;
      readonly thanks: string;
      /** What stands before and after the day until which the data is kept. */
      readonly kept: readonly [string, string];
      readonly question: string;
      readonly contact: string;
    }
  >
> = {
  en: {
    date: "en-GB",
    title: "This demo has ended",
    thanks: "Thank you for trying it out. Nobody can sign in here any more.",
    kept: ["We keep its data until ", "."],
    question: "Do you have questions, or would you like to carry on?",
    contact: "Talk to us",
  },
  de: {
    date: "de-DE",
    title: "Diese Demo ist beendet",
    thanks: "Vielen Dank, dass Sie sie ausprobiert haben. Hier kann sich niemand mehr anmelden.",
    kept: ["Wir bewahren die Daten bis zum ", " auf."],
    question: "Haben Sie Fragen oder möchten Sie weitermachen?",
    contact: "Sprechen Sie mit uns",
  },
} as const;
