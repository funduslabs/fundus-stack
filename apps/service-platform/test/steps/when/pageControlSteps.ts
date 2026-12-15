/**
 * @file `When` steps that use the page of the host the scenario opened
 * last as a person would: pressing buttons, switches and radio buttons by
 * their accessible name and typing into labelled fields. Each waits for
 * its control, since pages load their data after they render.
 */
import { interpolate } from "@fundusstack/testing";
import { When } from "@cucumber/cucumber";
import {
  fieldsOf,
  fillIn,
  lastHostPage,
  press,
  pressablesNamedLike,
  pressablesOf,
  waitOnPage,
} from "../../support/browser/pageControls.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When("I press {string} on the page", async function (this: PlatformWorld, name: string) {
  const page = lastHostPage(this);
  const expected = interpolate(name, this.values);
  const control = await waitOnPage(page, `an enabled control "${expected}"`, () =>
    pressablesOf(page, expected).find((element) => !element.hasAttribute("disabled")),
  );
  press(page, control);
});

When("I press {string} in the dialog on the page", async function (this: PlatformWorld, name: string) {
  const page = lastHostPage(this);
  const expected = interpolate(name, this.values);
  const control = await waitOnPage(page, `an enabled control "${expected}" in a dialog`, () =>
    pressablesOf(page, expected, true).find((element) => !element.hasAttribute("disabled")),
  );
  press(page, control);
});

When(
  "I press the first control named {string} and more on the page",
  async function (this: PlatformWorld, prefix: string) {
    const page = lastHostPage(this);
    const expected = interpolate(prefix, this.values);
    const control = await waitOnPage(page, `an enabled control "${expected} …"`, () =>
      pressablesNamedLike(page, expected).find((element) => !element.hasAttribute("disabled")),
    );
    press(page, control);
  },
);

When(
  "I fill in {string} with {string} on the page",
  async function (this: PlatformWorld, label: string, value: string) {
    const page = lastHostPage(this);
    const expected = interpolate(label, this.values);
    const input = await waitOnPage(page, `the field "${expected}"`, () => fieldsOf(page, expected)[0]);
    fillIn(page, input, interpolate(value, this.values));
  },
);
