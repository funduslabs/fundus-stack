Feature: Sign-in methods of an address
  `GET /auth/sign-in-methods` tells the sign-in screen, without a
  credential, what the address offers: the emailed code, whether the
  organization enforces single sign-on, and its active identity providers
  with id and name only. The operator address offers the emailed code only.

  Background:
    Given an organization "acme" with the owner "alice"

  @operation:getSignInMethods:200
  Scenario: The address of an organization offers its active identity providers
    Given "alice" added the identity provider "Okta" to "acme"
    And "alice" added the identity provider "Entra" to "acme"
    And "alice" added the identity provider "Staging" to "acme"
    And "alice" disabled the identity provider "Staging" in "acme"
    When I send GET "/api/platform/v1/auth/sign-in-methods" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/type" is "sign-in-methods"
    And the response value "/data/id" is "{acme.id}"
    And the response value "/data/attributes/isEmailCodeAvailable" is "true"
    And the response value "/data/attributes/isSsoEnforced" is "false"
    And the response value "/data/attributes/identityProviders" is "[{\"id\":\"{Okta}\",\"name\":\"Okta\"},{\"id\":\"{Entra}\",\"name\":\"Entra\"}]"
    And the response value "/data/attributes/privacyNoticeUrls" is "null"

  @operation:getSignInMethods:200
  Scenario: An organization that enforces single sign-on says so
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" added the identity provider "Okta" to "acme"
    And "alice" enforced single sign-on in "acme"
    When I send GET "/api/platform/v1/auth/sign-in-methods" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isSsoEnforced" is "true"
    And the response value "/data/attributes/isEmailCodeAvailable" is "true"

  @operation:getSignInMethods:200
  Scenario: The operator address offers the emailed code only
    When I send GET "/api/platform/v1/auth/sign-in-methods"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/isEmailCodeAvailable" is "true"
    And the response value "/data/attributes/isSsoEnforced" is "false"
    And the response value "/data/attributes/identityProviders" is "[]"

  @operation:getSignInMethods:429
  Scenario: Requests per client are limited
    Given I have used up my rate limit
    When I send GET "/api/platform/v1/auth/sign-in-methods" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
