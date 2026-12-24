@replica
Feature: The platform keeps serving a demo that is being filled
  What protects the hand-over must not break the filling: changes at the same
  time do not block each other, and only a request that does not arrive is cut
  off, whatever version of HTTP it comes with.

  Scenario: Changes of the organization at the same time are all carried out
    Given the platform has a service for demos
    And an organization "customer" with the owner "alice"
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Acme Example" } } }
      """
    When 20 requests at once send PATCH "/api/platform/v1/organization" as "ida" in "acme", while "customer" is served
    Then each of these requests is answered 200

  Scenario: Over HTTP/2 a request that holds back its end is cut off, and an event stream stays open
    Given the platform has a service for demos and waits "2s" for the end of a request
    And the replica does not log "requests may arrive after the hand-over of a demo"
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    When a service opens the event stream over HTTP/2 at the internal address
    And the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "late.{scenario}@example.com", "displayName": "Late" } } }
      """
    And a service sends POST "/api/platform/v1/organization/users" over HTTP/2 to the internal address without its end
    Then the platform answers that request 408 "request_timeout" and closes its stream
    And the event stream over HTTP/2 is still open after 3 seconds

  Scenario: The platform warns when a request may arrive after the hand-over
    Given the platform has a service for demos and waits "30s" for the end of a request
    Then the replica logs "requests may arrive after the hand-over of a demo" at the level "warn"
