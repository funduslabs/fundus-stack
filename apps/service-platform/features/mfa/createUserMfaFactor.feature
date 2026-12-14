Feature: Add an authenticator app for yourself
  A user adds an authenticator app, which stays pending until its first
  code is verified; the `otpauth://` URI is shown once. With an active app
  already, the session must have proven a factor recently.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """

  Scenario: A user adds an authenticator app
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.mfa_factor.created"
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "pending"
    And the response value "/data/attributes/name" is "Work phone"
    And the response has the value "/meta/secret"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.mfa_factor.created"

  Scenario: Only one app can be pending
    Given "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Second phone" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  Scenario: A blank name is refused
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "   " } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/name"

  Scenario: A document without a kind is refused
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: Nobody adds an app for someone else
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: With an active app the session must be confirmed recently
    Given an organization "initech" that requires MFA with the owner "olivia"
    And 6 seconds pass
    When "olivia" sends POST "/api/platform/v1/organization/users/{olivia.id}/mfa" to tenant "initech"
    Then the response status is 403
    And the response is the error "reauthentication_required"
    And the response matches the documented schema

  Scenario: Without a session nothing is added
    When I send POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 429
