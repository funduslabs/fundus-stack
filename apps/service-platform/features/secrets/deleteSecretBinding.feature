Feature: End a binding
  The service itself ends it when the object is gone or names another secret;
  so can whoever may use or manage the folder. The secret can then be deleted
  again. It emits `platform.secret_binding.deleted`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"

  @operation:deleteSecretBinding:204 @operation:deleteSecret:204 @operation:deleteSecret:409 @event:platform.secret_binding.deleted
  Scenario: A bound secret stays until the service ends the binding
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_binding.*"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_in_use"
    And the response value "/errors/0/meta/consumers/0/consumer" is "notes"
    And the response value "/errors/0/meta/consumers/0/object" is "notes/notebook:nb1"
    And the response value "/errors/0/meta/hasMoreConsumers" is "false"
    And the response matches the documented schema
    When "notes" sends DELETE "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.secret_binding.deleted" whose "/data/secretBindingId" is "{binding}"
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 204

  @operation:deleteSecretFolder:409
  Scenario: A folder above a bound secret names the consumers too
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_in_use"
    And the response value "/errors/0/meta/consumers/0/reference" is "secret://payments/DB_PASSWORD"

  @operation:deleteSecretBinding:412
  Scenario: If-Match is not needed, but a stale one is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteSecretBinding:401
  Scenario: Without a session it is refused
    When I send DELETE "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteSecretBinding:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    When "bob" sends DELETE "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteSecretBinding:403
  Scenario: A service that acts for a service account does not end the bindings of that account
    Given the organization "acme" has the service account "robot" with the permissions "notes.use"
    And "alice" registered the customer service "x-robot" in "acme" for the service account "robot"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "{robot.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "robotBinding"
    And "alice" signed in the service account "robot" in "acme" with a new client secret
    And the service account "robot" of "acme" got an access token for "notes" as "robotNotes"
    And "robotNotes" sends GET "/api/notes/items" to tenant "acme"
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
    And "notes-for-robot" uses the bearer token "{exchanged}"
    When "notes-for-robot" sends DELETE "/api/platform/v1/secret-bindings/{robotBinding}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    When "robot" sends DELETE "/api/platform/v1/secret-bindings/{robotBinding}" to tenant "acme"
    Then the response status is 204

  @operation:deleteSecretBinding:404
  Scenario: An unknown binding is not found
    When "alice" sends DELETE "/api/platform/v1/secret-bindings/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteSecretBinding:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
