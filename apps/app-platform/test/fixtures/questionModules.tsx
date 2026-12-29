import {
  defineModule,
  definePlugin,
  type IConnectUsageReceiver,
  type IModule,
  platformAccountSections,
  platformSignInQuestions,
  platformUsageReceivers,
  SignInQuestion,
  useLanguage,
} from "@fundusstack/module-sdk";
import {
  Button,
  DialogBody,
  DialogFooter,
  Field,
  Heading,
  Switch,
  Text,
} from "@fundusstack/module-sdk/components";
import { createFakeUsageReceiver } from "@fundusstack/module-sdk/fakes";
import { useSyncExternalStore } from "react";

/** What the person is asked, each on its own. */
type ITopic = "usage" | "news";

/** The texts of `x-survey`, in every language. */
const TEXTS = {
  en: {
    question: "May we ask you two things?",
    intro:
      "Both answers are voluntary, and Notes works the same whatever you choose. You can change them at any time in your profile.",
    usage: "May we count which pages you open?",
    usageText: "We count pages and steps, never what you write. We keep the numbers for one year.",
    news: "May we send you news about Notes?",
    newsText: "At most one mail a month about new functions. We never pass your address on.",
    no: "No, Thanks",
    yes: "Yes, You May",
  },
  de: {
    question: "Dürfen wir Sie zwei Dinge fragen?",
    intro:
      "Beide Antworten sind freiwillig, und Notizen funktioniert in jedem Fall gleich. Sie können sie jederzeit in Ihrem Profil ändern.",
    usage: "Dürfen wir zählen, welche Seiten Sie öffnen?",
    usageText: "Wir zählen Seiten und Schritte, nie Ihre Inhalte. Die Zahlen bewahren wir ein Jahr auf.",
    news: "Dürfen wir Ihnen Neues über Notizen schicken?",
    newsText: "Höchstens eine Mail im Monat über neue Funktionen. Ihre Adresse geben wir nie weiter.",
    no: "Nein, danke",
    yes: "Ja, gerne",
  },
} as const;

const TOPICS = ["usage", "news"] as const;

/** The answers of the person. A real module reads and stores them with its service. */
let answers: Readonly<Partial<Record<ITopic, boolean>>> = {};
const listeners = new Set<() => void>();

/** Stores an answer and keeps it on the page (`storyAnswers`). */
function answer(topic: ITopic, isAllowed: boolean): void {
  answers = { ...answers, [topic]: isAllowed };
  Reflect.set(window, "storyAnswers", answers);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The answers, updated when they change. */
const useAnswers = () => useSyncExternalStore(subscribe, () => answers);

/** Two questions in one dialog, each with two equal answers; it goes once both are answered. */
function SurveyQuestion() {
  const text = TEXTS[useLanguage()];
  const given = useAnswers();
  const open = TOPICS.filter((topic) => given[topic] === undefined);
  if (open.length === 0) return null;
  return (
    <SignInQuestion title={text.question}>
      <DialogBody className="flex flex-col gap-5 pb-6">
        <Text tone="muted">{text.intro}</Text>
        {open.map((topic) => (
          <section key={topic} aria-labelledby={`survey-${topic}`} className="flex flex-col gap-2">
            <Heading level={3} size="sm" id={`survey-${topic}`}>
              {text[topic]}
            </Heading>
            <Text>{text[`${topic}Text`]}</Text>
            <div className="grid grid-cols-2 gap-2">
              <Button aria-describedby={`survey-${topic}`} onClick={() => answer(topic, false)}>
                {text.no}
              </Button>
              <Button aria-describedby={`survey-${topic}`} onClick={() => answer(topic, true)}>
                {text.yes}
              </Button>
            </div>
          </section>
        ))}
      </DialogBody>
    </SignInQuestion>
  );
}

/** The same choices in the profile, where the person changes them. */
function SurveyChoices() {
  const text = TEXTS[useLanguage()];
  const given = useAnswers();
  return (
    <div className="flex max-w-lg flex-col gap-4">
      {TOPICS.map((topic) => (
        <Field key={topic} label={text[topic]} description={text[`${topic}Text`]}>
          <Switch checked={given[topic] === true} onCheckedChange={(isAllowed) => answer(topic, isAllowed)} />
        </Field>
      ))}
    </div>
  );
}

/** Listens to the usage events only while the person allows it, and keeps them on the page (`storyUsage`). */
const connectWhileAllowed: IConnectUsageReceiver = (connect) => {
  let disconnect: (() => void) | undefined;
  const receiver = createFakeUsageReceiver();
  Reflect.set(window, "storyUsage", receiver);
  const follow = () => {
    if (answers.usage === true) disconnect ??= connect(receiver);
    else {
      disconnect?.();
      disconnect = undefined;
    }
  };
  listeners.add(follow);
  follow();
};

/** A module that asks the person two things after the sign-in and follows the answers. */
export function surveyModule(platform: string): IModule {
  answers = {};
  listeners.clear();
  return defineModule({
    slug: "x-survey",
    version: "1.0.0",
    platform,
    plugins: [
      definePlugin(platformSignInQuestions, { load: async () => SurveyQuestion }),
      definePlugin(platformAccountSections, {
        meta: {
          title: { en: "Notes and You", de: "Notizen und Sie" },
          description: {
            en: "What Notes may do with your data. Only you see and change this.",
            de: "Was Notizen mit Ihren Daten tun darf. Nur Sie sehen und ändern das.",
          },
        },
        load: async () => SurveyChoices,
      }),
      definePlugin(platformUsageReceivers, { load: async () => connectWhileAllowed }),
    ],
  });
}

/** Whether somebody read the greeting of `x-greeting`. */
let isGreetingRead = false;

/** A question of another module, which waits for its turn. */
function GreetingQuestion() {
  useAnswers();
  if (isGreetingRead) return null;
  return (
    <SignInQuestion title="Have you seen the new handbook?">
      <DialogBody>It explains every page of the console in a few minutes.</DialogBody>
      <DialogFooter>
        <Button
          onClick={() => {
            isGreetingRead = true;
            for (const listener of listeners) listener();
          }}
        >
          Yes, I Have
        </Button>
      </DialogFooter>
    </SignInQuestion>
  );
}

/** A second module with a question. */
export function greetingModule(platform: string): IModule {
  isGreetingRead = false;
  return defineModule({
    slug: "x-greeting",
    version: "1.0.0",
    platform,
    plugins: [definePlugin(platformSignInQuestions, { load: async () => GreetingQuestion })],
  });
}

/** Crashes at once. */
function Crashing(): never {
  throw new TypeError("The question of x-unwell crashed");
}

/** A module whose questions are missing, never arrive, crash or have nothing to ask, and whose section in the profile crashes. */
export function unwellModule(platform: string): IModule {
  return defineModule({
    slug: "x-unwell",
    version: "1.0.0",
    platform,
    plugins: [
      definePlugin(platformSignInQuestions, {
        load: () => Promise.reject(new Error("Loading chunk 7 failed")),
      }),
      definePlugin(platformSignInQuestions, { load: () => new Promise(() => {}) }),
      definePlugin(platformSignInQuestions, { load: async () => Crashing }),
      definePlugin(platformSignInQuestions, { load: async () => () => null }),
      definePlugin(platformAccountSections, {
        meta: { title: { en: "Unwell", de: "Unwohl" } },
        load: async () => Crashing,
      }),
    ],
  });
}
