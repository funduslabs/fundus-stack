Feature: Enrol an authenticator app during sign-in
  `POST /auth/sign-ins/{id}/enroll-mfa` adds an authenticator app to a
  sign-in in `mfa_enrollment_required` and returns its `otpauth://` URI
  once in `meta.secret`. Operators always enrol at their first sign-in.

  Background:
    Given "olga" is an operator
    And I started an operator sign-in of "olga"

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
    And I remember the response value "/meta/secret" as "secret"
    And the response body contains:
      """
      { "data": { "type": "sign-ins" } }
      """

  Scenario: Enrolling before the address is proven is a conflict
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  Scenario: Another browser does not find the sign-in
    Given I verified the emailed code of the operator "olga"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    When "olga" sends POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    Then the response status is 404
    And the response matches the documented schema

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
