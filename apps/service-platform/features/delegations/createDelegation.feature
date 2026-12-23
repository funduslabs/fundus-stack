Feature: Let a service act for you outside a request
  A user lets a service of the installation get a JWT for them outside a
  request (policy § 9.7 (2)), for the receivers they name, until the
  delegation expires, at most 90 days away. The delegation takes effect only
  as SpiceDB relationships, written before the answer. Only a recent session
  of the user creates one: no service can grant itself a delegation.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "wiki" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "acme"
    And I remember the time in 86400 seconds as "tomorrow"
    And "alice" signs in to "acme" again

  @smoke @operation:createDelegation:201
  @event:platform.delegation.created
  Scenario: A user lets a service act for them
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.delegation.created"
    And "alice" signs in to "acme" again
    And the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "wiki", "receivers": ["platform", "notes"], "expiresAt": "{tomorrow}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/attributes/service" is "wiki"
    And the response value "/data/attributes/receivers/0" is "notes"
    And the response value "/data/attributes/receivers/1" is "platform"
    And I remember the response value "/data/id" as "delegation"
    And the organization "acme" lists the relationship "delegation:{delegation}#tenant@tenant:{acme.id}"
    And the organization "acme" lists the relationship "delegation:{delegation}#delegator@user:{alice.id}"
    And the organization "acme" lists the relationship "delegation:{delegation}#delegate@service_account:wiki"
    And the organization "acme" lists the relationship "delegation:{delegation}#receiver@service_account:platform"
    And the organization "acme" lists the relationship "delegation:{delegation}#receiver@service_account:notes"
    And the webhook receiver receives a delivery of "platform.delegation.created" whose "/data/delegationId" is "{delegation}"
    And the delivery value "/data/service" is "wiki"

  @operation:createDelegation:422
  Scenario Outline: A delegation must be bounded (<case>)
    Given I remember the time in <seconds> seconds as "end"
    And the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "<service>", "receivers": [<receivers>], "expiresAt": "{end}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/<attribute>"
    And the response matches the documented schema

    Examples:
      | case                                       | service | receivers         | seconds | attribute |
      | a service that is not installed            | crm     | "platform"        | 3600    | service   |
      | a service the organization has not enabled | legacy  | "platform"        | 3600    | service   |
      | a receiver that is not installed           | wiki    | "platform", "crm" | 3600    | receivers |
      | the service as its own receiver            | wiki    | "wiki"            | 3600    | receivers |
      | an end in the past                         | wiki    | "platform"        | -60     | expiresAt |
      | an end more than 90 days away              | wiki    | "platform"        | 7862400 | expiresAt |

  @operation:createDelegation:201 @operation:createDelegation:409
  Scenario: One delegation per service
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "wiki", "receivers": ["notes"], "expiresAt": "{tomorrow}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @replica
  @operation:createDelegation:403
  Scenario: The session must be confirmed recently
    Given the service runs with the setting "platform.durations.reauthentication" set to "5s"
    And 6 seconds pass
    And the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "wiki", "receivers": ["platform"], "expiresAt": "{tomorrow}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 403
    And the response is the error "reauthentication_required"
    And the response matches the documented schema

  @operation:createDelegation:400
  Scenario: A document without receivers is refused
    Given the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "wiki", "expiresAt": "{tomorrow}" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createDelegation:401
  Scenario: A service acting for the user cannot grant itself a delegation
    Given "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-alice" uses the bearer token "{exchanged}"
    And the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "notes", "receivers": ["platform"], "expiresAt": "{tomorrow}" } } }
      """
    When "notes-for-alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 401

  @operation:createDelegation:401
  Scenario: Without a session nothing is created
    Given the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "wiki", "receivers": ["platform"], "expiresAt": "{tomorrow}" } } }
      """
    When I send POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 401

  @operation:createDelegation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 429
