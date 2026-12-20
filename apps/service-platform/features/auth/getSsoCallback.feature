Feature: Sign in with an identity provider
  `GET /auth/sso/callback` is where an identity provider of the organization
  sends the browser back after a single sign-on that `POST /auth/sign-ins`
  with `method: sso` started. The platform redeems the code with its PKCE
  verifier and the client secret, verifies the ID token and finds the user
  by provider and `sub`. An account without a user is linked once by an
  address the provider verified in one of its email domains, or creates a
  user while just-in-time provisioning is on. Every refusal looks the same
  to the browser: the sign-in screen with `error=sso_failed`. The test
  plays the provider's login page and makes the code itself.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" added the test identity provider "Okta" to "acme" for the email domain "mail.test"

  @operation:getSsoCallback:302
  @event:platform.session.created
  Scenario: A user signs in by the address the provider verified, then by the account alone
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.session.created"
    And I start a single sign-on with "Okta" to tenant "acme" returning to "/teams?view=all"
    When I come back from the identity provider as "okta-alice" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    Then the response status is 302
    And the response redirects to "http://{acme.host}/teams"
    And the redirect parameter "view" is "all"
    And the response header "cache-control" is "no-store"
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"
    And the response clears the cookie "fundus_sign_in"
    And the identity provider "Okta" was asked for tokens once, with HTTP Basic credentials of its client
    And the webhook receiver receives a delivery of "platform.session.created" whose "/actor/id" is "{alice.id}"
    And the delivery value "/data/method" is "sso"
    And the delivery value "/data/identityProviderId" is "{Okta}"
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response value "/data/attributes/email" is "{alice.email}"
    And the response value "/data/attributes/method" is "sso"
    And the response value "/data/attributes/hasMfa" is "false"
    Given I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-alice"
    Then the response redirects to "http://{acme.host}/"
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"

  @operation:getSsoCallback:302
  Scenario: Each identity provider has subjects of its own
    Given the organization "acme" has the member "bob"
    And "alice" added the test identity provider "Entra" to "acme" for the email domain "mail.test"
    And I start a single sign-on with "Okta" to tenant "acme"
    And I come back from the identity provider as "same-subject" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    And the response sets the cookie "__Host-fundus_session" with "Path=/"
    And I start a single sign-on with "Entra" to tenant "acme"
    When I come back from the identity provider as "same-subject"
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    Given I start a single sign-on with "Entra" to tenant "acme"
    When I come back from the identity provider as "same-subject" with the claims:
      | email          | {bob.email} |
      | email_verified | true        |
    Then the response redirects to "http://{acme.host}/"
    When I send GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response value "/data/attributes/email" is "{bob.email}"

  @operation:getSsoCallback:302
  Scenario Outline: An ID token with the wrong <claim> is refused
    Given I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-alice" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
      | <claim>        | <value>       |
    Then the response status is 302
    And the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"

    Examples:
      | claim | value                                  |
      | nonce | not-the-nonce-of-the-sign-in           |
      | aud   | another-client                         |
      | aud   | ["{Okta.clientId}", "another-client"]  |
      | iss   | http://elsewhere.example/okta          |
      | exp   | 1000000000                             |

  @operation:getSsoCallback:302
  Scenario: An ID token signed with a key the provider does not publish is refused
    Given I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-alice" with a bad signature
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"

  @operation:getSsoCallback:302
  Scenario Outline: An address is not linked <case>
    Given the organization "acme" has the member "bob"
    And I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-bob" with the claims:
      | email          | <email>    |
      | email_verified | <verified> |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"

    Examples:
      | case                                 | email                         | verified |
      | that the provider did not verify     | {bob.email}                   | false    |
      | outside the provider's email domains | bob.{scenario}@other.example  | true     |

  @operation:getSsoCallback:302
  Scenario: An address with no email domains configured is never linked
    Given the organization "acme" has the member "bob"
    And "alice" added the test identity provider "Plain" to "acme"
    And I start a single sign-on with "Plain" to tenant "acme"
    When I come back from the identity provider as "plain-bob" with the claims:
      | email          | {bob.email} |
      | email_verified | true        |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"

  @operation:getSsoCallback:302
  Scenario: A break-glass user never signs in with an identity provider
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-bob" with the claims:
      | email          | {bob.email} |
      | email_verified | true        |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"

  @operation:getSsoCallback:302
  Scenario: A linked user who became a break-glass user is refused as well
    Given the organization "acme" has the member "bob"
    And I start a single sign-on with "Okta" to tenant "acme"
    And I come back from the identity provider as "okta-bob" with the claims:
      | email          | {bob.email} |
      | email_verified | true        |
    And the response sets the cookie "__Host-fundus_session" with "Path=/"
    And "alice" made "bob" a break-glass user in "acme"
    And I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-bob"
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"

  @operation:getSsoCallback:302
  Scenario: A user linked to one account of a provider is not linked to another by address
    Given I start a single sign-on with "Okta" to tenant "acme"
    And I come back from the identity provider as "okta-alice" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    And the response sets the cookie "__Host-fundus_session" with "Path=/"
    And I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-someone-else" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"

  @operation:getSsoCallback:302
  Scenario: An unknown address is refused while just-in-time provisioning is off
    Given I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-newcomer" with the claims:
      | email          | newcomer.{scenario}@mail.test |
      | email_verified | true                          |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    When "alice" sends GET "/api/platform/v1/organization/users?filter[email]=newcomer.{scenario}@mail.test" to tenant "acme"
    Then the response lists 0 resources

  @operation:getSsoCallback:302
  @event:platform.user.created
  Scenario: An unknown address becomes a member while just-in-time provisioning is on
    Given "alice" turned on just-in-time provisioning in "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.created"
    And I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-newcomer" with the claims:
      | email          | Newcomer.{scenario}@mail.test |
      | email_verified | true                          |
      | name           | Nora Newcomer                 |
    Then the response redirects to "http://{acme.host}/"
    And the response sets the cookie "__Host-fundus_session" with "Path=/"
    And the webhook receiver receives a delivery of "platform.user.created"
    When I send GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response value "/data/attributes/email" is "newcomer.{scenario}@mail.test"
    And the response value "/data/attributes/displayName" is "Nora Newcomer"

  @operation:getSsoCallback:302
  Scenario: An unverified unknown address is not provisioned
    Given "alice" turned on just-in-time provisioning in "acme"
    And I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-newcomer" with the claims:
      | email          | newcomer.{scenario}@mail.test |
      | email_verified | false                         |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"

  @operation:getSsoCallback:302
  Scenario: A state is used once
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.sign_in.failed"
    And I start a single sign-on with "Okta" to tenant "acme"
    And I come back from the identity provider as "okta-alice" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    And the response redirects to "http://{acme.host}/"
    When I come back from the identity provider again
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"
    And the webhook receiver receives no delivery of "platform.sign_in.failed"

  @operation:getSsoCallback:302
  Scenario: A state the platform did not issue is refused
    Given I start a single sign-on with "Okta" to tenant "acme"
    When I come back from the identity provider as "okta-alice" with the state "forged-state"
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"

  @operation:getSsoCallback:302
  @event:platform.sign_in.failed
  Scenario: Another browser cannot complete the sign-in, which then fails
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.sign_in.failed"
    And I start a single sign-on with "Okta" to tenant "acme"
    And I remember the response value "/data/id" as "signIn"
    When another browser comes back from the identity provider as "okta-alice"
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"
    And the webhook receiver receives a delivery of "platform.sign_in.failed" whose "/data/signInId" is "{signIn}"
    And the delivery value "/data/method" is "sso"
    When I come back from the identity provider as "okta-alice" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    Then the redirect parameter "error" is "sso_failed"

  @operation:getSsoCallback:302
  Scenario: A browser with an interaction cookie of its own cannot complete another browser's sign-in
    Given I start a single sign-on with "Okta" to tenant "acme"
    When another browser that started a single sign-on with "Okta" comes back from the identity provider as "okta-alice" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the response sets no cookie "__Host-fundus_session"

  @operation:getSsoCallback:302
  Scenario: An error of the provider is refused like every other failure
    Given I start a single sign-on with "Okta" to tenant "acme" returning to "/teams"
    When I come back from the identity provider with the error "access_denied"
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"
    And the redirect parameter "returnTo" is "/teams"
    And the redirect has no parameter "error_description"

  @operation:getSsoCallback:302
  Scenario: A provider disabled after the start does not sign anyone in
    Given I start a single sign-on with "Okta" to tenant "acme"
    And "alice" disabled the identity provider "Okta" in "acme"
    When I come back from the identity provider as "okta-alice" with the claims:
      | email          | {alice.email} |
      | email_verified | true          |
    Then the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "error" is "sso_failed"

  @operation:getSsoCallback:404
  Scenario: The operator address has no callback
    When I send GET "/api/platform/v1/auth/sso/callback?state=s&code=c"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getSsoCallback:429
  Scenario: Requests per client are limited
    Given I have used up my rate limit
    When I send GET "/api/platform/v1/auth/sso/callback?state=s&code=c" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
