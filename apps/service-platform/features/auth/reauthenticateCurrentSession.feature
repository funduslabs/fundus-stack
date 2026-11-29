Feature: Confirm the current session with a second factor
  `POST /auth/sessions/current/reauthenticate` takes a code of one of the
  caller's active authenticator apps, or a recovery code, and sets
  `authenticatedAt` of the session to now. Without an active app it is
  `409` `no_active_factor`; after 5 wrong codes the session is revoked.

  Scenario: A code of the authenticator app confirms the session
    Given an organization "acme" that requires MFA with the owner "alice"
    And I remember an authenticator code of "alice" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/mfa" is "true"

  Scenario: A recovery code confirms the session
    Given an organization "acme" that requires MFA with the owner "alice"
    And I remember a recovery code of "alice" as "recoveryCode"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "recoveryCode": "{recoveryCode}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    Then the response status is 200

  Scenario: A user without an authenticator app signs in again instead
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    Then the response status is 409
    And the response is the error "no_active_factor"
    And the response matches the documented schema

  Scenario: A wrong code is refused
    Given an organization "acme" that requires MFA with the owner "alice"
    And I remember a wrong authenticator code of "alice" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the response matches the documented schema

  Scenario: Five wrong codes revoke the session
    Given an organization "acme" that requires MFA with the owner "alice"
    And I remember a wrong authenticator code of "alice" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "recoveryCode": "WRONG-CODE1" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "recoveryCode": "WRONG-CODE2" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "recoveryCode": "WRONG-CODE3" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "recoveryCode": "WRONG-CODE4" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    Then the response status is 422
    When "alice" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401

  Scenario: A request without a session is unauthenticated
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema

  Scenario: Requests per client are limited
    Given an organization "acme" that requires MFA with the owner "alice"
    And "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sessions/current/reauthenticate" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
