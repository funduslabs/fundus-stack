@replica
Feature: The service for demos fills a demo in the name of invented people
  While a demo is `filling`, the `jwt-bearer` grant gives the service a JWT
  for any person of that demo, with the service in `act`, valid 15 seconds
  instead of 60 (policy § 9.7 (2)). So only invented people are in it: until
  the hand-over the platform refuses every user and invitation with a real
  address, whoever asks, and every identity provider.

  Background:
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"

  @operation:token:200
  Scenario: The service acts as an invented person for 15 seconds, for the platform and the products of the demo
    When the service for demos asks for a JWT of "ida" in "acme" for "platform"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/expires_in" is "15"
    And the access token claim "sub" is "{ida.id}"
    And the access token claim "act" is "{\"sub\":\"demo\"}"
    And the access token claim "client_id" is "demo"
    And the access token claim "aud" is "platform"
    And the access token claim "tenantId" is "{acme.id}"
    And the access token claim "iss" is "http://{acme.host}/"
    When the service for demos asks for a JWT of "ida" in "acme" for "wiki"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    When the service for demos asks for a JWT of "ida" in "acme" for "gateway"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    When the service for demos asks for a JWT of "ida" in "acme" for "notes"
    Then the response status is 200
    And the access token claim "aud" is "notes"
    And I remember the response value "/access_token" as "forNotes"
    # A product that exchanges it to call on gets no JWT that lasts longer.
    Given 2000 milliseconds pass
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forNotes}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 200
    And the response value "/expires_in" matches "^(1[0-3]|[1-9])$"
    # The service itself cannot exchange anything.
    Given I remember an assertion of the service for demos as "client"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forNotes}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: Only invented people get into a demo that is being filled
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "ivo.{scenario}@example.org", "displayName": "Ivo" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When a service sends POST "/api/platform/v1/organization/users" to the internal address
    Then the response status is 201
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "mallory.{scenario}@mail.test", "displayName": "Mallory" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When a service sends POST "/api/platform/v1/organization/users" to the internal address
    Then the response status is 422
    And the error source pointer is "/data/attributes/email"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "mallory.{scenario}@mail.test" } } }
      """
    When a service sends POST "/api/platform/v1/organization/invitations" to the internal address
    Then the response status is 422
    And the error source pointer is "/data/attributes/email"
    # Not even an operator can add a real person.
    Given "olga" is signed in as an operator
    And the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "mallory.{scenario}@mail.test", "reason": "Ticket 4712: wants in" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 422
    And no mail was sent to "mallory.{scenario}@mail.test"

  @operation:updateWebhookSubscription:409 @operation:updateCustomerModule:409 @operation:updateSecretSource:409
  Scenario Outline: Nothing is set up that could act or listen after the hand-over (<case>)
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "<type>", "attributes": <attributes> } }
      """
    When a service sends POST "/api/platform/v1/<path>" to the internal address
    Then the response status is 409
    And the response is the error "conflict"
    Given the service for demos acts as "ida" in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "<type>", "id": "01900000-0000-7000-8000-000000000000", "attributes": { "<attribute>": "<value>" } } }
      """
    When a service sends PATCH "/api/platform/v1/<path>/01900000-0000-7000-8000-000000000000" to the internal address
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

    Examples:
      | case | type | path | attribute | value | attributes |
      | an identity provider | identity-providers | identity-providers | status | active | { "name": "Own", "issuer": "https://idp.example.com", "clientId": "demo", "clientSecret": "demo-secret" } |
      | a webhook subscription | webhook-subscriptions | webhook-subscriptions | status | active | { "url": "https://hooks.example.com", "eventTypes": ["*"] } |
      | a customer module | customer-modules | organization/customer-modules | status | active | { "slug": "x-own", "name": "Own", "url": "https://modules.example.com/x-own/mf-manifest.json" } |
      | a customer service | customer-services | organization/customer-services | status | active | { "slug": "x-own", "url": "https://service.example.com", "certificateAuthority": "none" } |
      | a secret source | secret-sources | secret-sources | name | Other | { "slug": "own", "name": "Own", "url": "https://secrets.example.com" } |

  Scenario: Nobody signs in as an invented person while the demo is being filled
    When I started a sign-in of "ida" to tenant "acme"
    Then the response status is 201
    And no mail was sent to "{ida.email}"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "ines.{scenario}@example.com" } } }
      """
    When a service sends POST "/api/platform/v1/organization/invitations" to the internal address
    Then the response status is 201
    Given I remember the token of the invitation of "ines.{scenario}@example.com" as "invitation"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{invitation}", "displayName": "Ines" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/token"

  Scenario: More requests at once than the pool has connections do not hold up the platform
    The pool has 10 connections. A request that took a second one while it holds the first would wait for good,
    with every other tenant, once ten do so at the same time.
    Given an organization "customer" with the owner "alice"
    When 60 requests at once ask for a JWT of "ida" in "acme" for "notes", while "customer" is served
    Then each of these requests is answered 200
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "robot" } } }
      """
    When 60 requests at once send POST "/api/platform/v1/organization/service-accounts/01900000-0000-7000-8000-000000000000/service-account-credentials" as "ida" in "acme", while "customer" is served
    Then each of these requests is answered 404
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "01900000-0000-7000-8000-000000000000", "attributes": { "name": "Other" } } }
      """
    When 60 requests at once send PATCH "/api/platform/v1/organization/roles/01900000-0000-7000-8000-000000000000" as "ida" in "acme", while "customer" is served
    Then each of these requests is answered 404
