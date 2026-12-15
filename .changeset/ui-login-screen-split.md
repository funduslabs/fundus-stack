---
"@fundusstack/ui": major
"@fundusstack/app-platform": patch
---

The `LoginScreen` is split into one component per step, and its types follow the names of policy 07
§ 7.6. Breaking: `LoginStep`, `LoginAction`, `MfaSubmission` and `LoginScreenProps` are now
`ILoginStep`, `ILoginAction`, `IMfaSubmission` and `ILoginScreenProps`, and the prop `pending` is
`isPending`. The screen looks and behaves as before. The host uses the new names.
