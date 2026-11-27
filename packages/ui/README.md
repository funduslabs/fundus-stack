# @fundus/ui

Shared React components for Fundus products. Right now this is deliberately
minimal: a single, unstyled `LoginScreen`, so that every product uses the
same login from day one. Styling and more components come later.

```tsx
import { LoginScreen } from "@fundus/ui";

<LoginScreen
  productName="Fundus Audit"
  methods={[{ type: "oidc", id: "entra", label: "Microsoft Entra ID" }, { type: "password" }]}
  onSsoSignIn={(method) => startSso(method.id)}
  onPasswordSignIn={({ email, password }) => signIn(email, password)}
/>;
```
