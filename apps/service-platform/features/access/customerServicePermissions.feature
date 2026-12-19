Feature: Permissions of customer services
  The manifest of a customer service declares tenant-wide permissions
  (`x-invoices.approve`). They are data, not schema: each is an object of
  `customer_permission` in SpiceDB whose id names the tenant, so the same slug
  in two organizations never shares a permission. They appear in the role
  management of their own organization only, are given like every other
  permission (directly, through roles, to teams with or without subteams),
  the owner always holds them, and they leave with the customer service.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "dave"
    And the organization "acme" has the admin "carol"
    And an organization "globex" with the owner "gary"
    And the organization "globex" has the member "gina"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "acmeService"
    And I remember the response header "ETag" as "acmeServiceEtag"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.globex.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-services" to tenant "globex"
    And the customer service "x-invoices" of "acme" declares the permissions "approve, view"
    And the customer service "x-invoices" of "globex" declares the permissions "approve, archive"

  Scenario: Each organization's role management shows only its own customer services' permissions
    When "alice" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-invoices" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response value "/data/0/id" is "x-invoices.approve"
    And the response value "/data/1/id" is "x-invoices.view"
    And the response value "/data/0/attributes/namespace" is "x-invoices"
    And the response matches the documented schema
    When "gary" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-invoices" to tenant "globex"
    Then the response lists 2 resources
    And the response value "/data/0/id" is "x-invoices.approve"
    And the response value "/data/1/id" is "x-invoices.archive"
    When "gary" sends GET "/api/platform/v1/organization/permissions/x-invoices.view" to tenant "globex"
    Then the response status is 404
    When "alice" sends GET "/api/platform/v1/organization/permissions/x-invoices.view" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "x-invoices view"

  Scenario: Registering a customer service with permissions does not change the SpiceDB schema
    Then the SpiceDB schema defines "customer_permission"
    And the SpiceDB schema does not define "x_invoices"

  Scenario: A permission given in one organization gives nothing in the other
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.permission.assigned"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "x-invoices.approve" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.permission.assigned" whose "/data/subjectId" is "{bob.id}"
    And the delivery value "/data/permissionId" is "x-invoices.approve"
    And the organization "acme" lists the relationship "customer_permission:{acme.id}/x-invoices/approve#assignee@user:{bob.id}"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "x-invoices.approve" },
        { "resource": "tenant:{acme.id}", "permission": "x-invoices.view" },
        { "resource": "tenant:{globex.id}", "permission": "x-invoices.approve" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{globex.id}", "permission": "x-invoices.approve" },
        { "resource": "tenant:{globex.id}", "permission": "x-invoices.archive" }
      ] } } }
      """
    When "gina" sends POST "/api/platform/v1/authz/evaluations" to tenant "globex"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{globex.id}", "permission": "x-invoices.approve" },
        { "resource": "tenant:{globex.id}", "permission": "x-invoices.archive" }
      ] } } }
      """
    When "gary" sends POST "/api/platform/v1/authz/evaluations" to tenant "globex"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true}]"

  Scenario: The owner holds every permission of the organization's customer services
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "x-invoices.approve" },
        { "resource": "tenant:{acme.id}", "permission": "x-invoices.view" },
        { "resource": "tenant:{acme.id}", "permission": "x-invoices.archive" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true},{\"isAllowed\":false}]"

  Scenario: A role with the permission reaches the members of a team and its subteams
    Given "alice" created the team "accounting" in "acme"
    And "alice" created the team "payables" inside "accounting" in "acme"
    And "alice" added "dave" to the team "payables" in "acme"
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Approver" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "x-invoices.approve" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "approver"
    And the organization "acme" lists the relationship "customer_permission:{acme.id}/x-invoices/approve#role@role:{approver}"
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{approver}", "meta": { "shouldIncludeSubteams": true } } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{accounting.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "x-invoices.approve" } ] } } }
      """
    When "dave" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results/0/isAllowed" is "true"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "x-invoices.approve" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results/0/isAllowed" is "false"

  Scenario: Nobody gives a permission of a customer service they do not hold
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "x-invoices.approve" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"

  Scenario: A permission of another organization's customer service cannot be given
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "x-invoices.archive" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 422
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Archivist" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "x-invoices.archive" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 422

  Scenario: The objects of customer services' permissions are internal to the schema
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "customer_permission:{acme.id}/x-invoices/approve", "permission": "held" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: Deleting the customer service takes its permissions from roles and subjects
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "x-invoices.approve" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Viewer" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "x-invoices.view" } ] } } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    And I remember the response value "/data/id" as "viewer"
    And the request header "If-Match" is "{acmeServiceEtag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/{acmeService}" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists no relationship "customer_permission:{acme.id}/x-invoices/approve#assignee@user:{bob.id}"
    And the organization "acme" lists no relationship "customer_permission:{acme.id}/x-invoices/view#role@role:{viewer}"
    And SpiceDB has no relationship "customer_permission:{acme.id}/x-invoices/approve#tenant@tenant:{acme.id}"
    And SpiceDB has the relationship "customer_permission:{globex.id}/x-invoices/approve#tenant@tenant:{globex.id}"
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/roles/{viewer}" to tenant "acme"
    Then the response value "/data/relationships/permissions/data" is "[]"
    When "gary" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-invoices" to tenant "globex"
    Then the response lists 2 resources
