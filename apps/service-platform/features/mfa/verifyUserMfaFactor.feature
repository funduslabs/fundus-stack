Feature: Activate an authenticator app with its first code
  The first code of a pending app activates it, marks the user
  `mfaEnabled` and returns its recovery codes once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """
    And "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    And I remember the response value "/data/id" as "factor"
    And I remember the response value "/meta/secret" as "secret"

  Scenario: The first code activates the app
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.mfa_factor.activated, platform.recovery_codes.generated"
    And I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa/{factor}/verify" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the response has the value "/meta/recoveryCodes/9"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.mfa_factor.activated"
    And the webhook receiver receives a delivery of "platform.recovery_codes.generated"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response value "/data/attributes/mfaEnabled" is "true"

  Scenario: An active app cannot be activated again
    Given I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    And "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa/{factor}/verify" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa/{factor}/verify" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"

  Scenario: A wrong code is refused
    Given I remember a wrong authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa/{factor}/verify" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/code"
    And the response matches the documented schema

  Scenario: Another user's app is not found
    Given the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa/{factor}/verify" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: Without a session nothing is activated
    Given the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/organization/users/{bob.id}/mfa/{factor}/verify" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa/{factor}/verify" to tenant "acme"
    Then the response status is 429
