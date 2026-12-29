import { platformSignInQuestions, usePlugin } from "@fundusstack/module-sdk";
import { Fragment, type JSX } from "react";
import { QuietPluginsContext } from "../providers/QuietPluginsContext.ts";

/**
 * The plugins of `platform.sign-in-questions`, above every page of the
 * console: each shows its question while it has one, one after the other in
 * the `QuestionQueueProvider` around them. One that loads, has nothing to ask
 * or failed is not visible. The element comes before the rest of the console,
 * so a question is the first thing the Tab key reaches.
 *
 * @returns The plugins, or `null` without one.
 */
export function SignInQuestions(): JSX.Element | null {
  const questions = usePlugin(platformSignInQuestions);
  if (questions.length === 0) return null;
  return (
    <div className="contents" data-extension-point={platformSignInQuestions.id}>
      <QuietPluginsContext.Provider value={true}>
        {questions.map(({ key, Component }) => (
          <Fragment key={key}>
            <Component />
          </Fragment>
        ))}
      </QuietPluginsContext.Provider>
    </div>
  );
}
