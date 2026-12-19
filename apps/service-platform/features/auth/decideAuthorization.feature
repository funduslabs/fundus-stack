Feature: Approve or deny a pending authorization
  The consent screen records the user's decision. Approving remembers the
  consent and sends the browser back with a code; denying sends it back
  with `access_denied`. A decision is final.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "Claude" is registered in "acme"
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&state=s-3" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """

  @operation:decideAuthorization:200
  @event:platform.authorized_application.created
  Scenario: Approving remembers the consent and returns a code
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.authorized_application.*"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "approved"
    And the response redirects to "http://127.0.0.1:7777/callback"
    And the redirect has the parameter "code"
    And the redirect parameter "state" is "s-3"
    And the redirect parameter "iss" is "http://{acme.host}/"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.authorized_application.created" whose "/data/applicationId" is "{Claude.clientId}"

  @operation:decideAuthorization:200
  @event:platform.authorized_application.updated
  Scenario: Consenting to more claims updates the authorisation
    Given "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.authorized_application.updated"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid%20profile&nonce=n" to tenant "acme"
    And I remember the redirect parameter "authorization" as "second"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{second}/decide" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.authorized_application.updated" whose "/data/claims" is "[\"openid\",\"profile\"]"

  @operation:decideAuthorization:200
  Scenario: Denying sends access_denied back
    Given the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": false } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "denied"
    And the redirect parameter "error" is "access_denied"
    And the redirect parameter "state" is "s-3"
    And the redirect has no parameter "code"

  @operation:decideAuthorization:200
  Scenario: An application blocked meanwhile gets unauthorized_client
    Given "alice" blocked the application "Claude" in "acme"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 200
    And the redirect parameter "error" is "unauthorized_client"

  @operation:decideAuthorization:200 @operation:decideAuthorization:409
  Scenario: A decision is final
    Given "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": false } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"

  @operation:decideAuthorization:400
  Scenario: A document without the decision is a bad request
    Given the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": {} } }
      """
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 400

  @operation:decideAuthorization:404
  Scenario: Another session cannot decide
    Given "alice" signs in to "acme" again
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 404

  @operation:decideAuthorization:401
  Scenario: Without a session
    When I send POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 401

  @operation:decideAuthorization:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    Then the response status is 429
