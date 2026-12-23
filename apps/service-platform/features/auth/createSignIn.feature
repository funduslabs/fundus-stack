Feature: Start a sign-in
  `POST /auth/sign-ins` mails a 6-digit code and answers `201` with
  `status: code_sent`, whether or not the address can sign in, so accounts
  cannot be enumerated. The sign-in is bound to the browser that started it
  by an interaction cookie. Users sign in on their tenant host, operators
  on the operator address with `principalType: operator`. With
  `method: sso` it starts a single sign-on with an active identity provider
  of the organization instead: `meta.redirectUri` is the authorization
  request the browser is sent to.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:createSignIn:201
  Scenario: A user of the organization gets a code
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "code_sent"
    And the response value "/data/attributes/principalType" is "user"
    And the response value "/data/attributes/attemptsRemaining" is "5"
    And the response has the header "ETag"
    And the response sets the cookie "fundus_sign_in" with "Path=/api/platform/v1/auth; HttpOnly; Secure; SameSite=Lax"
    And "alice" receives a mail with the subject "Your sign-in code"
    And the mail contains "Your sign-in code is"

  @operation:createSignIn:201
  Scenario: An address without an account gets the same answer
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "nobody.{scenario}@mail.test" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "code_sent"
    And the response value "/data/attributes/attemptsRemaining" is "5"

  @operation:createSignIn:201
  Scenario: An operator signs in on the operator address
    Given "olga" is an operator
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{olga.email}", "principalType": "operator" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/principalType" is "operator"
    And "olga" receives a mail with the subject "Your sign-in code"

  @operation:createSignIn:422
  Scenario: An operator cannot sign in on a tenant host
    Given "olga" is an operator
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{olga.email}", "principalType": "operator" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/principalType"
    And the response matches the documented schema

  @operation:createSignIn:422
  Scenario: A user cannot sign in on the operator address
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins"
    Then the response status is 422
    And the error source pointer is "/data/attributes/principalType"

  @operation:createSignIn:400
  Scenario: A sign-in without an address is rejected
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "principalType": "user" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createSignIn:201 @operation:createSignIn:429
  Scenario: Sign-ins per address are limited
    Given I started a sign-in of "alice" to tenant "acme"
    And I started a sign-in of "alice" to tenant "acme"
    And I started a sign-in of "alice" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "Retry-After"
    And the response header "RateLimit-Policy" is '"sign-in-address";q=3;w=60'
    And the response matches the documented schema

  @operation:createSignIn:429
  Scenario: Requests per client are limited
    Given I have used up my rate limit
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "RateLimit"

  @operation:createSignIn:201
  Scenario: A retry with the same Idempotency-Key gets the same sign-in
    Given the request header "Idempotency-Key" is "retry-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "first"
    Given the request header "Idempotency-Key" is "retry-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And the response value "/data/id" is "{first}"

  @operation:createSignIn:201
  Scenario: A retry is replayed only to the browser that sent the request
    Given the request header "cookie" is "fundus_browser=first-{scenario}"
    And the request header "Idempotency-Key" is "browser-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "first"
    Given the request header "cookie" is "fundus_browser=second-{scenario}"
    And the request header "Idempotency-Key" is "browser-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "second"
    And the value "first" differs from the value "second"

  @operation:createSignIn:201 @operation:createSignIn:422
  Scenario: An Idempotency-Key used for another request is refused
    Given the request header "Idempotency-Key" is "reuse-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    Given the request header "Idempotency-Key" is "reuse-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "other.{scenario}@mail.test" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 422
    And the response is the error "idempotency_key_reused"
    And the error source header is "Idempotency-Key"

  @operation:createSignIn:201 @operation:createSignIn:409 @exclusive
  Scenario: A retry while the first request still runs is a conflict
    Given "olga" is an operator
    And PostgreSQL stops answering
    And the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{olga.email}", "principalType": "operator" } } }
      """
    When I start sending POST "/api/platform/v1/auth/sign-ins"
    And 300 milliseconds pass
    Given the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{olga.email}", "principalType": "operator" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins"
    Then the response status is 409
    And the response is the error "idempotency_key_in_use"
    And the response matches the documented schema
    When PostgreSQL answers again
    Then the request I started answers 201

  @operation:createSignIn:201
  Scenario: A single sign-on sends the browser to the identity provider
    Given "alice" added the test identity provider "Okta" to "acme"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "method": "sso", "identityProviderId": "{Okta}", "returnTo": "/teams" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/method" is "sso"
    And the response value "/data/attributes/status" is "sso_pending"
    And the response has no value "/data/attributes/email"
    And the response sets the cookie "fundus_sign_in" with "Path=/api/platform/v1/auth; HttpOnly; Secure; SameSite=Lax"
    And the response redirects to "{Okta.issuer}/authorize"
    And the redirect parameter "response_type" is "code"
    And the redirect parameter "client_id" is "{Okta.clientId}"
    And the redirect parameter "redirect_uri" is "http://{acme.host}/api/platform/v1/auth/sso/callback"
    And the redirect parameter "scope" is "openid email profile"
    And the redirect parameter "code_challenge_method" is "S256"
    And the redirect has the parameter "code_challenge"
    And the redirect has the parameter "state"
    And the redirect has the parameter "nonce"

  @operation:createSignIn:404
  Scenario Outline: A single sign-on needs an active identity provider of the organization (<case>)
    Given "alice" added the test identity provider "Okta" to "acme"
    And "alice" disabled the identity provider "Okta" in "acme"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "method": "sso", "identityProviderId": "<provider>" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema
    And the response sets no cookie "fundus_sign_in"

    Examples:
      | case     | provider                             |
      | disabled | {Okta}                               |
      | unknown  | 01900000-0000-7000-8000-000000000000 |

  @operation:createSignIn:422
  Scenario Outline: A single sign-on returns only to a path of the organization's address (<returnTo>)
    Given "alice" added the test identity provider "Okta" to "acme"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "method": "sso", "identityProviderId": "{Okta}", "returnTo": "<returnTo>" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/returnTo"
    And the response matches the documented schema

    Examples:
      | returnTo                   |
      | https://evil.example/      |
      | //evil.example/            |
      | /\\\\evil.example          |
      | /sign-in?returnTo=%2F      |
      | /teams/../sign-in/         |

  @operation:createSignIn:400
  Scenario: A single sign-on takes no address
    Given "alice" added the test identity provider "Okta" to "acme"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "method": "sso", "identityProviderId": "{Okta}", "email": "{alice.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/email"

  @operation:createSignIn:422
  Scenario: Operators do not sign in with single sign-on
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "method": "sso", "identityProviderId": "01900000-0000-7000-8000-000000000000" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins"
    Then the response status is 422
    And the error source pointer is "/data/attributes/method"

  @operation:createSignIn:502
  Scenario: An identity provider whose discovery document names another issuer cannot be used
    Given "alice" added the test identity provider "Broken" to "acme" whose discovery names another issuer
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "method": "sso", "identityProviderId": "{Broken}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 502
    And the response is the error "oauth_discovery_failed"
    And the response matches the documented schema
    And the response sets no cookie "fundus_sign_in"
