Feature: Enrol an authenticator app during sign-in
  `POST /auth/sign-ins/{id}/enroll-mfa` adds an authenticator app to a
  sign-in in `mfa_enrollment_required` and returns its `otpauth://` URI
  once in `meta.credential`. Operators always enrol at their first sign-in.
  Enrolling again, after a reload, replaces the pending app of the sign-in.

  Background:
    Given "olga" is an operator
    And I started an operator sign-in of "olga"

  @operation:enrollMfaSignIn:200
  Scenario: An operator gets the secret of a new authenticator app
    Given I verified the emailed code of the operator "olga"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "mfa_enrollment_required"
    And I remember the response value "/meta/credential" as "secret"
    And the response body contains:
      """
      { "data": { "type": "sign-ins" } }
      """

  @operation:enrollMfaSignIn:200
  Scenario: Enrolling again after a reload replaces the pending app
    Given a tenant "acme" that requires MFA with the invited owner "bob"
    And "bob" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    And I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    And I remember the response value "/data/id" as "bobSignIn"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{bobSignIn}/enroll-mfa" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{bobSignIn}/enroll-mfa" to tenant "acme"
    Then the response status is 200
    And I remember the response value "/meta/credential" as "secret"
    And I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{bobSignIn}/verify-mfa" to tenant "acme"
    And the response status is 200
    And the response has the value "/meta/credential/9"
    And I send GET "/api/platform/v1/auth/me" to tenant "acme"
    And I remember the response value "/data/id" as "bobId"
    When I send GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response value "/data/0/attributes/status" is "active"
    And the response has no value "/data/1"
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Tablet" } } }
      """
    When I send POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response status is 201

  @operation:enrollMfaSignIn:409
  Scenario: Enrolling before the address is proven is a conflict
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:enrollMfaSignIn:404
  Scenario: Another browser does not find the sign-in
    Given I verified the emailed code of the operator "olga"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When "olga" sends POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 404
    And the response matches the documented schema

  @operation:enrollMfaSignIn:200 @operation:enrollMfaSignIn:422
  Scenario: An Idempotency-Key used for another request is refused
    Given I verified the emailed code of the operator "olga"
    And the request header "Idempotency-Key" is "enrol-{scenario}"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 200
    Given the request header "Idempotency-Key" is "enrol-{scenario}"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Tablet" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 422
    And the response is the error "idempotency_key_reused"
    And the response matches the documented schema

  @operation:enrollMfaSignIn:429
  Scenario: Requests per client are limited
    Given I verified the emailed code of the operator "olga"
    And I have used up my rate limit
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 429
    And the response matches the documented schema
