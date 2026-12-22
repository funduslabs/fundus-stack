Feature: Show the value of a secret
  Only a person with the right `reveal` sees the value, in `meta.secret`, and
  every time emits `platform.secret.revealed`. `platform.manage_secrets` does
  not include the right: even an owner has to be given it.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"

  @operation:revealSecret:200 @event:platform.secret.revealed
  Scenario: A member with reveal sees the value, and the event says so
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.*"
    And "alice" gave the user "bob" the right "reveal" on the folder "/" of "acme"
    When "bob" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/secret" is "test-value"
    And the response has no value "/data/attributes/value"
    And the response header "Cache-Control" is "no-store"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.secret.revealed"
    And the delivery value "/data/secretId" is "{DB_PASSWORD}"
    And the delivery value "/actor/id" is "{bob.id}"
    And the delivery does not contain "test-value"

  @operation:revealSecret:403
  Scenario: An owner without the right is refused
    When "alice" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:revealSecret:403
  Scenario: No service account sees a value, not even as a member of a team with the right
    Given the organization "acme" has the service account "robot"
    And "alice" signed in the service account "robot" in "acme" with a new client secret
    And "alice" created the team "backend" in "acme"
    And the request body is:
      """
      { "data": [{ "type": "service-accounts", "id": "{robot.id}" }] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{backend.id}/relationships/members" to tenant "acme"
    And "alice" gave the team "backend" the right "reveal" on the folder "/payments" of "acme"
    When "robot" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response status is 403
    And the response is the error "person_required"
    When "robot" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 403

  @operation:revealSecret:403
  Scenario: A service that acts for a person with the right is refused
    Given "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    And the product "notes" is enabled for the organization "acme"
    And "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-alice" uses the bearer token "{exchanged}"
    When "notes-for-alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 200
    When "notes-for-alice" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response status is 403
    And the response is the error "person_required"

  @operation:revealSecret:401
  Scenario: Without a session it is refused
    When I send POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:revealSecret:404
  Scenario: An unknown secret is not found
    When "alice" sends POST "/api/platform/v1/secrets/01900000-0327-7756-8e6b-6e6f776e0000/reveal" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:revealSecret:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
