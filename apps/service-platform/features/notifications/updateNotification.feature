Feature: Mark a notification as read
  A user marks their own notification as read or unread, with the `ETag` they
  last read in `If-Match`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    And "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/eventType" is "notes.notebook.shared"
    And I remember the response value "/data/0/id" as "notification"
    And "bob" sends GET "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "notifications", "id": "{notification}", "attributes": { "isRead": true } } }
      """

  @smoke @operation:updateNotification:200
  Scenario: A user marks their notification as read and as unread again
    Given the request header "If-Match" is "{etag}"
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isRead" is "true"
    And the response matches the documented schema
    And I remember the response header "ETag" as "read"
    When "bob" sends GET "/api/platform/v1/auth/notifications?filter[isRead]=true" to tenant "acme"
    Then the response value "/data/0/id" is "{notification}"
    Given the request header "If-Match" is "{read}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "notifications", "id": "{notification}", "attributes": { "isRead": false } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response value "/data/attributes/isRead" is "false"
    And the response header "ETag" is "{etag}"

  @operation:updateNotification:404
  Scenario: Another user of the organization cannot mark it
    Given the request header "If-Match" is "{etag}"
    When "alice" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:updateNotification:404
  Scenario: A user of another organization cannot mark it
    Given an organization "globex" with the owner "gina"
    And the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "notifications", "id": "{notification}", "attributes": { "isRead": true } } }
      """
    When "gina" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "globex"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

  @operation:updateNotification:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"

  @operation:updateNotification:428
  Scenario: A change without If-Match is refused
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 428

  @operation:updateNotification:422
  Scenario: The document names the addressed notification
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "notifications", "id": "{bob.id}", "attributes": { "isRead": true } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"

  @operation:updateNotification:400
  Scenario: A read state that is no boolean is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "notifications", "id": "{notification}", "attributes": { "isRead": "yes" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 400

  @operation:updateNotification:401
  Scenario: Marking needs a session
    Given the request header "If-Match" is "{etag}"
    When I send PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 401

  @operation:updateNotification:403
  Scenario: A write of another origin is refused
    Given the request header "If-Match" is "{etag}"
    And the request header "Origin" is "https://evil.example"
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:updateNotification:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "notifications", "id": "{notification}", "attributes": { "isRead": true } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/notifications/{notification}" to tenant "acme"
    Then the response status is 429
