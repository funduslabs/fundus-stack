Feature: Nobody connects a system of their own to a demo
  Webhooks, secret sources, identity providers, customer services, customer
  modules and stored secrets are off in demos (`DEMO_FEATURES`, policy § 9.9).
  Every operation that adds or changes an outside address or a credential is
  `403` `feature_off_in_demo`, for the owner too, before anything is called or
  stored. Reading and deleting stay possible, and every other organization
  has all of them. A request that was authenticated while the demo was still
  being filled is refused by the rule of `heldRequest.feature`.

  @operation:createWebhookSubscription:403 @operation:createSecretSource:403 @operation:createIdentityProvider:403
  @operation:createCustomerService:403 @operation:createCustomerModule:403
  Scenario Outline: The owner of a demo adds none, the owner of another organization does (<type>)
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "<type>", "attributes": <attributes> } }
      """
    When "bob" sends POST "/api/platform/v1/<path>" to tenant "tryout"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    And the response matches the documented schema
    When "bob" sends GET "/api/platform/v1/<path>" to tenant "tryout"
    Then the response status is 200
    And the response has no value "/data/0"
    Given the request body is:
      """
      { "data": { "type": "<type>", "attributes": <attributes> } }
      """
    When "alice" sends POST "/api/platform/v1/<path>" to tenant "acme"
    Then the response status is 201

    Examples:
      | type | path | attributes |
      | webhook-subscriptions | webhook-subscriptions | { "url": "https://hooks.example.com/own", "eventTypes": ["*"] } |
      | secret-sources | secret-sources | { "slug": "own", "name": "Own", "url": "https://secrets.example.com" } |
      | identity-providers | identity-providers | { "name": "Own", "issuer": "https://idp.example.com", "clientId": "own", "clientSecret": "test-secret" } |
      | customer-services | organization/customer-services | { "slug": "x-own", "url": "https://service.example.com", "certificateAuthority": "{customerAuthority}" } |
      | customer-modules | organization/customer-modules | { "slug": "x-own", "name": "Own", "url": "https://modules.example.com/own" } |

  @operation:updateWebhookSubscription:403 @operation:updateSecretSource:403 @operation:updateIdentityProvider:403
  @operation:updateCustomerService:403 @operation:updateCustomerModule:403
  Scenario Outline: The owner of a demo changes none (<type>)
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And an organization "acme" with the owner "alice"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "<type>", "id": "01900000-0000-7000-8000-000000000000", "attributes": <attributes> } }
      """
    When "bob" sends PATCH "/api/platform/v1/<path>/01900000-0000-7000-8000-000000000000" to tenant "tryout"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    # Another organization gets as far as the one that does not exist.
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "<type>", "id": "01900000-0000-7000-8000-000000000000", "attributes": <attributes> } }
      """
    When "alice" sends PATCH "/api/platform/v1/<path>/01900000-0000-7000-8000-000000000000" to tenant "acme"
    Then the response status is 404

    Examples:
      | type | path | attributes |
      | webhook-subscriptions | webhook-subscriptions | { "url": "https://hooks.example.com/own" } |
      | secret-sources | secret-sources | { "url": "https://secrets.example.com" } |
      | identity-providers | identity-providers | { "clientSecret": "test-secret" } |
      | customer-services | organization/customer-services | { "url": "https://service.example.com" } |
      | customer-modules | organization/customer-modules | { "url": "https://modules.example.com/own" } |

  @operation:rotateSecretWebhookSubscription:403 @operation:redeliverWebhookDelivery:403
  @operation:testSecretSource:403 @operation:testIdentityProvider:403
  Scenario Outline: The platform calls no address and makes no new secret for the owner of a demo (<path>)
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And an organization "acme" with the owner "alice"
    When "bob" sends POST "/api/platform/v1/<path>" to tenant "tryout"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    When "alice" sends POST "/api/platform/v1/<path>" to tenant "acme"
    Then the response status is 404

    Examples:
      | path |
      | webhook-subscriptions/01900000-0000-7000-8000-000000000000/rotate-secret |
      | webhook-deliveries/01900000-0000-7000-8000-000000000000/redeliver |
      | secret-sources/01900000-0000-7000-8000-000000000000/test |
      | identity-providers/01900000-0000-7000-8000-000000000000/test |

  @smoke @operation:createSecretSource:403 @operation:createSecret:403 @operation:importSecretFolder:403
  Scenario: The address got no request, and the credential is stored and logged nowhere
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And a secret source runs
    And the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "own", "name": "Own", "url": "{sourceUrl}" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-sources" to tenant "tryout"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    And the secret source received no request
    # Folders hold no credential.
    Given "bob" created the secret folder "/payments" in "tryout"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value-{scenario}" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "tryout"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    And the response does not contain "test-value-{scenario}"
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "tryout"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    And the response does not contain "test-value-{scenario}"
    When "bob" sends GET "/api/platform/v1/secrets?filter[path]=/payments" to tenant "tryout"
    Then the response status is 200
    And the response has no value "/data/0"
    And no log of the installation contains "test-value-{scenario}"

  Scenario: Without the permission the answer stays the missing permission
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And the organization "tryout" has the member "mia"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "https://hooks.example.com/own", "eventTypes": ["*"] } } }
      """
    When "mia" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "tryout"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:createSecretSource:403 @operation:createCustomerModule:403 @operation:createSecret:403
  Scenario Outline: More refusals at once than the pool has connections do not hold up the platform (<type>)
    The pool has 10 connections. A refusal reads the tenant on the connection of its transaction; if it needed a
    second one, ten of them would wait for each other and nobody would be served any more.
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And an organization "globex" with the owner "gina"
    And "bob" created the secret folder "/payments" in "tryout"
    And the request body is:
      """
      { "data": { "type": "<type>", "attributes": <attributes> } }
      """
    When "bob" sends 60 times at once POST "/api/platform/v1/<path>" to tenant "tryout", while "gina" of "globex" is served
    Then each of these requests is answered 403 with the error "feature_off_in_demo"

    Examples:
      | type | path | attributes |
      | secret-sources | secret-sources | { "slug": "own", "name": "Own", "url": "https://secrets.example.com" } |
      | customer-modules | organization/customer-modules | { "slug": "x-own", "name": "Own", "url": "https://modules.example.com/own" } |
      | secrets | secret-folders/{folder.payments}/secrets | { "name": "DB_PASSWORD", "value": "test-value" } |

  @operation:createSecret:201 @operation:createSecret:409
  Scenario: Many changes at once in another organization need one connection each as well
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gina"
    And "alice" created the secret folder "/payments" in "acme"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value" } } }
      """
    When "alice" sends 60 times at once POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme", while "gina" of "globex" is served
    Then one of these requests is answered 201 and every other 409

  @replica @operation:createSecret:201 @operation:updateSecret:403 @operation:deleteSecret:204
  Scenario: What the filling stored is read and deleted by the owner afterwards, but not changed
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/secret-folders?filter[path]=/" to the internal address
    Then the response status is 200
    And I remember the response value "/data/0/id" as "root"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "EXAMPLE", "value": "test-value" } } }
      """
    When a service sends POST "/api/platform/v1/secret-folders/{root}/secrets" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "secret"
    Given the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    Given "paula" signs in to "acme" again
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{secret}", "attributes": { "value": "other-value" } } }
      """
    When "paula" sends PATCH "/api/platform/v1/secrets/{secret}" to tenant "acme"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    When "paula" sends GET "/api/platform/v1/secrets/{secret}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/version" is "1"
    Given the request header "If-Match" is "*"
    When "paula" sends DELETE "/api/platform/v1/secrets/{secret}" to tenant "acme"
    Then the response status is 204
