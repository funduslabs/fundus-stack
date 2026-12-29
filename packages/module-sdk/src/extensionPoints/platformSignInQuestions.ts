import type { IType } from "../interfaces/IType.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * Questions of modules to the person who signed in, each asked until the
 * person has answered it. The host renders every plugin once per page load,
 * on every page of the console, and the plugin decides: it renders a
 * `SignInQuestion` while it has something to ask, and nothing otherwise. One
 * question shows at a time and the page stays usable. A plugin that is slow
 * or fails is not noticed. The component gets no props.
 */
export const platformSignInQuestions: {
  readonly id: "platform.sign-in-questions";
  readonly version: 1;
  readonly kind: "component";
  readonly isMultiple: true;
  readonly description: "Questions of modules to the person who signed in.";
  readonly props: IType<Record<string, never>>;
} = defineExtensionPoint({
  id: "platform.sign-in-questions",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Questions of modules to the person who signed in.",
  props: type<Record<string, never>>(),
});
