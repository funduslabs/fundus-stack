Feature: Search secrets
  The secrets of the whole tree on which the caller holds a right, by path,
  name or text, and never their values.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"
    And "alice" created the secret folder "/mail" in "acme"
    And "alice" stored the secret "SMTP_PASSWORD" with the value "test-value" in the folder "/mail" of "acme"

  @operation:listSecrets:200
  Scenario: Secrets are found by path, name and text
    When "alice" sends GET "/api/platform/v1/secrets" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/name" is "DB_PASSWORD"
    And the response value "/data/1/attributes/name" is "SMTP_PASSWORD"
    And the response has no value "/data/2"
    And the response does not contain "test-value"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/mail&filter[name]=SMTP_PASSWORD,DB_PASSWORD" to tenant "acme"
    Then the response value "/data/0/attributes/reference" is "secret://mail/SMTP_PASSWORD"
    And the response has no value "/data/1"
    When "alice" sends GET "/api/platform/v1/secrets?filter[search]=paym&sort=-updatedAt" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "DB_PASSWORD"
    And the response has no value "/data/1"

  @operation:listSecrets:200
  Scenario: A member finds the secrets it may use
    Given "alice" gave the user "bob" the right "use" on the folder "/payments" of "acme"
    And "alice" gave the user "bob" the right "list" on the folder "/mail" of "acme"
    When "bob" sends GET "/api/platform/v1/secrets" to tenant "acme"
    Then the response value "/data/1/attributes/name" is "SMTP_PASSWORD"
    When "bob" sends GET "/api/platform/v1/secrets?filter[right]=use" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "DB_PASSWORD"
    And the response has no value "/data/1"

  @operation:listSecrets:400
  Scenario: An unknown right is refused
    When "alice" sends GET "/api/platform/v1/secrets?filter[right]=own" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listSecrets:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secrets" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecrets:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secrets" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
