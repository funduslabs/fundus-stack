Feature: Block or unblock an application
  Blocking ends every user's authorisation of the application and its
  tokens at once and refuses new ones; unblocking allows new
  authorisations but restores nothing. Needs
  `platform.manage_applications` and `If-Match`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "mcp" is registered in "acme"
    And "alice" signed in to the application "mcp" with the scope "openid" in "acme"

  @smoke @operation:updateApplication:200
  @event:platform.application.blocked
  Scenario: Blocking revokes the application's access
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.application.*,platform.authorized_application.*"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "blocked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "blocked"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.application.blocked" whose "/data/applicationId" is "{mcp.clientId}"
    And the webhook receiver receives a delivery of "platform.authorized_application.revoked" whose "/data/reason" is "application_blocked"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "unauthorized_client"

  @operation:updateApplication:200
  @event:platform.application.unblocked
  Scenario: Unblocking allows new authorisations and restores nothing
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.application.unblocked"
    And "alice" blocked the application "mcp" in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.application.unblocked"
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/authorized-applications" to tenant "acme"
    Then the response lists 0 resources
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401

  @operation:updateApplication:200
  Scenario: The same status changes nothing
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 200
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 200

  @operation:updateApplication:403
  Scenario: A member is refused
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "blocked" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 403

  @operation:updateApplication:412
  Scenario: A stale ETag
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "blocked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 412

  @operation:updateApplication:422
  Scenario: The document names another application
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "applications", "id": "01900000-0011-76f7-8468-657200000000", "attributes": { "status": "blocked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"

  @operation:updateApplication:428
  Scenario: If-Match is required
    Given the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "blocked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 428

  @operation:updateApplication:401
  Scenario: Without a credential
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "blocked" } } }
      """
    When I send PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 401

  @operation:updateApplication:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "applications", "id": "{mcp.clientId}", "attributes": { "status": "blocked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/applications/{mcp.clientId}" to tenant "acme"
    Then the response status is 429
