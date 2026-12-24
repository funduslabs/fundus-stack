Feature: A hand-over is repeated until the owner has the demo
  The hand-over is stored in the database first and applied in SpiceDB right
  afterwards. When SpiceDB fails in between and the outbox gives up, the owner
  exists but may do nothing. The service then repeats the hand-over.

  @replica
  Scenario: A repeated hand-over gives the same owner the demo, and nobody else
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And I remember the response value "/data/id" as "paula.id"
    Given SpiceDB never got the relationship "tenant:{acme.id}#owner@user:{paula.id}"
    When "paula" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403
    When the service for demos hands "acme" over to "mallory"
    Then the response status is 409
    And the response is the error "conflict"
    # As long as something is not applied, the answer says so.
    Given the outbox of tenant "acme" holds a relationship change that SpiceDB refuses
    When the service for demos hands "acme" over to "paula"
    Then the response status is 503
    And the response is the error "relationships_not_applied"
    Given the refused relationship change of tenant "acme" is gone
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    And the response value "/data/attributes/phase" is "handed_over"
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 200
    When "paula" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    And the response does not contain "mallory"
