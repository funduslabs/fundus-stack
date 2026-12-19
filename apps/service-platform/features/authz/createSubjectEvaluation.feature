Feature: Evaluate permissions of any subject
  `POST /authz/subject-evaluations` answers 1 to 500 checks about any subject
  of the tenant in one `subject-evaluations` resource; nothing is stored. It
  needs `platform.check_access`: holders of `platform.view_access` and the
  service accounts of the services enabled for the tenant. A subject of
  another organization is never allowed.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"

  @operation:createSubjectEvaluation:200
  Scenario: An owner evaluates the permissions of another user
    Given the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_view_directory", "subject": "user:{bob.id}" }, { "resource": "tenant:{acme.id}", "permission": "platform_manage_users", "subject": "user:{bob.id}" }, { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response value "/data/type" is "subject-evaluations"
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":true}]"
    And the response matches the documented schema

  @operation:createSubjectEvaluation:200
  Scenario: A service asks about the users of its organization
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" }, { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{bob.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false}]"

  @operation:createSubjectEvaluation:200
  @operation:createSubjectEvaluation:401
  Scenario: A subject of another organization is never allowed
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_view_directory", "subject": "user:{gina.id}" }, { "resource": "tenant:{globex.id}", "permission": "platform_view_directory", "subject": "user:{gina.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_view_directory", "subject": "user:{gina.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "globex"
    Then the response status is 401

  @operation:createSubjectEvaluation:200
  Scenario: A permission of a product that is not enabled is denied, also when another service asks
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" } ] } } }
      """
    When "wiki" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":true}]"
    Given the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" } ] } } }
      """
    When "wiki" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":false}]"

  @operation:createSubjectEvaluation:400
  Scenario: A service may not ask for the relations internal to the schema of another product
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And the product "notes" is not enabled any more for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "assigned_notes_use", "subject": "user:{bob.id}" } ] } } }
      """
    When "wiki" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createSubjectEvaluation:403
  Scenario: A member without platform.view_access may not ask, also not about itself
    Given the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "is_owner", "subject": "user:{alice.id}" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 403
    And the response content type is "application/vnd.api+json"
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "is_owner", "subject": "user:{bob.id}" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 403

  @operation:createSubjectEvaluation:403
  Scenario: A service whose product is not enabled may not ask
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_view_directory", "subject": "user:{bob.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:createSubjectEvaluation:403
  Scenario: A user's JWT that a service exchanged asks with the rights of the user
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "bob" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then I remember the response value "/access_token" as "exchanged"
    Given "bob-through-notes" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "is_owner", "subject": "user:{alice.id}" } ] } } }
      """
    When "bob-through-notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:createSubjectEvaluation:400
  Scenario: A permission the schema does not define is a bad request
    Given the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "fly", "subject": "user:{bob.id}" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createSubjectEvaluation:401
  Scenario: Without a session nothing is evaluated
    Given the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "member", "subject": "user:{bob.id}" } ] } } }
      """
    When I send POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 401

  @operation:createSubjectEvaluation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "member", "subject": "user:{bob.id}" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 429
