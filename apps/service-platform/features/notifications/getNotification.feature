Feature: Get one of your notifications
  One notification of the signed-in user, with the `ETag` a change of it
  needs. Another user's, also one of another organization, is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    And "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/eventType" is "notes.notebook.shared"
    And I remember the response value "/data/0/id" as "notification"

  @operation:getNotification:200
  Scenario: A user reads their notification
    When "bob" sends GET "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 200
    And the response has the header "ETag"
    And the response value "/data/attributes/title" is "A notebook was shared with you"
    And the response matches the documented schema

  @operation:getNotification:404
  Scenario: Another user of the organization does not see it
    When "alice" sends GET "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:getNotification:404
  Scenario: A user of another organization does not see it
    Given an organization "globex" with the owner "gina"
    When "gina" sends GET "/api/platform/v1/auth/notifications/{notification}" to tenant "globex"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

  @operation:getNotification:401
  Scenario: Reading needs a session
    When I send GET "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 401

  @operation:getNotification:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 429
