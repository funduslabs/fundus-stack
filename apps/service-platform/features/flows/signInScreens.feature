Feature: Sign-in, consent and invitation screens in a real browser
  `module-platform` brings the screens the platform sends browsers to
  (ADR G-0012 §3.3, §7.5; ADR 0014): the sign-in with an email code and,
  where the account needs it, an authenticator app or its first enrolment
  with recovery codes; the consent screen of the OAuth authorization
  endpoint; accepting an invitation; and "My applications". "Connect" in an
  MCP client opens the authorization endpoint in the user's browser: without
  a session it shows the sign-in, then the consent, then returns to the
  client with a code. An existing session needs no second sign-in. These
  scenarios drive Chromium (Playwright) against the service on the tenant
  origin and read the codes from Mailpit, like a user.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And the application "Claude" is registered in "acme"
    And I remember the origin of tenant "acme" for a real browser as "acmeOrigin"

  Scenario: Connect signs in, asks for consent and returns a code; the second time it signs in nobody
    Given I remember a PKCE verifier as "v"
    When "bob" opens "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&state=first&resource={acmeOrigin}/api/notes/mcp/sales" of tenant "acme" in a real browser
    Then the real browser shows the heading "Sign in to Fundus"
    And the real browser reported no Content Security Policy violation
    When "bob" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Allow Claude to act as you in Notes?"
    And the real browser shows "127.0.0.1:7777"
    When "bob" clicks "Allow" in the real browser
    Then the real browser returned to the application with the state "first"
    And I remember the parameter "code" of that redirect as "code"
    Given the request header "Host" is "{acmeOrigin.host}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={Claude.clientId}&code={code}&redirect_uri={Claude.redirectUri}&code_verifier={v}&resource={acmeOrigin}/api/notes/mcp/sales
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response has the value "/access_token"
    Given I remember a PKCE verifier as "w"
    When "bob" opens "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={w.challenge}&code_challenge_method=S256&state=second&resource={acmeOrigin}/api/notes/mcp/sales" of tenant "acme" in a real browser
    Then the real browser returned to the application with the state "second"
    And I remember the parameter "code" of that redirect as "again"
    Given the request header "Host" is "{acmeOrigin.host}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={Claude.clientId}&code={again}&redirect_uri={Claude.redirectUri}&code_verifier={w}&resource={acmeOrigin}/api/notes/mcp/sales
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200

  Scenario: Denying the consent returns access_denied to the application
    Given I remember a PKCE verifier as "v"
    When "bob" opens "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&state=st&resource={acmeOrigin}/api/notes/mcp/sales" of tenant "acme" in a real browser
    And "bob" signs in with the code from the email in the real browser
    And "bob" clicks "Deny" in the real browser
    Then the real browser returned to the application with the state "st"
    And the parameter "error" of that redirect is "access_denied"

  Scenario: A pending consent belongs to the browser that started it
    Given the organization "acme" has the member "carol"
    And "alice" gave the permission "notes.use" to "carol" in "acme"
    And I remember a PKCE verifier as "v"
    When "bob" opens "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&state=st&resource={acmeOrigin}/api/notes/mcp/sales" of tenant "acme" in a real browser
    And "bob" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Allow Claude to act as you in Notes?"
    And I remember the address of the real browser as "consent"
    When "carol" opens "/" of tenant "acme" in a real browser
    And "carol" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Welcome, carol"
    When "carol" opens "{consent}" of tenant "acme" in a real browser
    Then the real browser shows the heading "This request is no longer valid"

  Scenario: A console address without a session signs in first and returns to it
    When "bob" opens "/account/applications" of tenant "acme" in a real browser
    Then the real browser shows the heading "Sign in to Fundus"
    And the real browser is at "/sign-in?returnTo=%2Faccount%2Fapplications"
    When "bob" signs in with the code from the email in the real browser
    Then the real browser shows the heading "My applications"
    And the real browser shows "No applications yet"

  Scenario: A user revokes an application under My applications, which must ask again
    Given "bob" authorized the application "Claude" for "notes" in "acme"
    And I remember a PKCE verifier as "v"
    When "bob" opens "/" of tenant "acme" in a real browser
    And "bob" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Welcome, bob"
    When "bob" chooses "My applications" in the user menu of the real browser
    Then the real browser shows "Acts as you in Notes"
    When "bob" clicks "Revoke Claude" in the real browser
    And the real browser answers the confirmation with "Revoke"
    Then the real browser shows "No applications yet"
    When "bob" opens "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&state=st&resource={acmeOrigin}/api/notes/mcp/sales" of tenant "acme" in a real browser
    Then the real browser shows the heading "Allow Claude to act as you in Notes?"

  Scenario: An account with an authenticator app enters its code after the email code
    Given an organization "globex" that requires MFA with the owner "dave"
    When "dave" opens "/" of tenant "globex" in a real browser
    And "dave" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Two-factor authentication"
    When "dave" enters the code of the authenticator app in the real browser
    Then the real browser shows the heading "Welcome, dave"

  Scenario: An invitation to an organization that requires MFA enrols an app and shows the recovery codes once
    Given a tenant "initech" that requires MFA with the invited owner "olga"
    When "olga" accepts the invitation to tenant "initech" in a real browser as "Olga"
    Then the real browser shows the heading "Set up an authenticator app"
    And the real browser is at "/invitations/accept"
    When "olga" sets up an authenticator app named "Phone" in the real browser
    Then the real browser shows the heading "Save your recovery codes"
    When "olga" checks "I have saved these codes" in the real browser
    And "olga" clicks "Continue" in the real browser
    Then the real browser shows the heading "Welcome, Olga"

  Scenario: The sign-in never says whether an address can sign in
    When "nobody" opens "/sign-in" of tenant "acme" in a real browser
    And "nobody" asks for a code and enters "000000" in the real browser
    Then the real browser shows the heading "Check your email"
    And the real browser shows "That code is not correct. Check it and try again."
    And the real browser shows "4 attempts left"
