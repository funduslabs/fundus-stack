Feature: Accept an invitation
  `POST /auth/invitation-acceptances` takes the token of an invitation link in
  an `invitation-acceptances` document, never in path or query, and signs the new user in without an email code, since the link proves the
  address. The owner invitation of a new tenant makes the user its owner.

  @operation:createInvitationAcceptance:201
  Scenario: The invited owner joins and is signed in
    Given a tenant "acme" with the invited owner "bob"
    And "bob" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "completed"
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"
    When I send GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response value "/data/attributes/displayName" is "Bob"
    And the response value "/data/attributes/email" is "{bob.email}"
    And I remember the response value "/data/id" as "bobId"
    And SpiceDB has the relationship "tenant:{acme.id}#owner@user:{bobId}"
    And SpiceDB has the relationship "tenant:{acme.id}#member@user:{bobId}"

  @operation:createInvitationAcceptance:201
  Scenario: A tenant that requires MFA asks the new user to enrol
    Given a tenant "acme" that requires MFA with the invited owner "bob"
    And "bob" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "mfa_enrollment_required"
    And the response sets the cookie "fundus_sign_in" with "HttpOnly; Secure"
    And the response sets no cookie "__Host-fundus_session"

  @operation:createInvitationAcceptance:201 @operation:createInvitationAcceptance:422
  Scenario: An invitation is accepted only once
    Given a tenant "acme" with the invited owner "bob"
    And "bob" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    And I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob again" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/token"
    And the response matches the documented schema

  @operation:createInvitationAcceptance:201 @operation:createInvitationAcceptance:409
  Scenario: A repeated acceptance with the same Idempotency-Key keeps no answer
    Given a tenant "acme" with the invited owner "bob"
    And "bob" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "accept-{scenario}"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    And I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "accept-{scenario}"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:createInvitationAcceptance:422
  Scenario: An expired invitation cannot be accepted
    Given a tenant "acme" with the invited owner "bob"
    And "bob" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    When 16 seconds pass
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    And I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 422

  @operation:createInvitationAcceptance:422
  Scenario: The token of another tenant is not valid here
    Given a tenant "acme" with the invited owner "bob"
    And a tenant "globex"
    And "bob" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Bob" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "globex"
    Then the response status is 422

  @operation:createInvitationAcceptance:429
  Scenario: Requests per client are limited
    Given a tenant "acme"
    And I have used up my rate limit
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "unknown", "displayName": "Bob" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
