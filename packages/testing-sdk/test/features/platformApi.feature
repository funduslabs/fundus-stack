Feature: The fake platform's API keeps a product inside its namespace and tenant
  The product calls the platform API directly, with its own JWT or one it
  exchanged for a user, as the real platform allows it: its own JWT has the
  permissions of services, the JWT of a user only what the user holds. The
  JWT the product received is refused, as on the platform.

  Background:
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And "alice" is a user of "acme"
    And "bob" is a user of "acme"

  Scenario: An exchanged JWT carries the user's rights only, with the user as subject
    Given the relationship "notes/notebook:nbk_fwd#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_fwd#owner@user:{bob}" exists
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform with the JWT of "alice" and:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_fwd", "relation": "reader", "subject": "user:{alice}"}}]} } }
      """
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"
    And SpiceDB has no relationship "notes/notebook:nbk_fwd#reader@user:{alice}"
    When the product calls GET "/api/platform/v1/authz/relationships" on the platform with the JWT of "alice"
    Then the response status is 403
    When the product calls POST "/api/platform/v1/authz/evaluations" on the platform with the JWT of "alice" and:
      """
      { "data": { "type": "evaluations", "attributes": {"checks": [{"resource": "notes/notebook:nbk_fwd", "permission": "view"}]} } }
      """
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "false"
    When the product calls POST "/api/platform/v1/authz/evaluations" on the platform with the JWT of "alice" and:
      """
      { "data": { "type": "evaluations", "attributes": {"checks": [{"resource": "notes/notebook:nbk_fwd", "permission": "view", "subject": "user:{bob}"}]} } }
      """
    Then the response status is 400
    And the response value "/errors/0/source/pointer" is "/data/attributes/checks/0/subject"
    When the product calls POST "/api/platform/v1/authz/subject-evaluations" on the platform with the JWT of "alice" and:
      """
      { "data": { "type": "subject-evaluations", "attributes": {"checks": [{"resource": "notes/notebook:nbk_fwd", "permission": "view", "subject": "user:{bob}"}]} } }
      """
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"
    When the product calls GET "/api/platform/v1/authz/subject-resources?filter[type]=notes/notebook&filter[permission]=view&filter[subject]=user:{bob}" on the platform with the JWT of "alice"
    Then the response status is 403
    When the product calls POST "/api/platform/v1/authz/subject-evaluations" on the platform for "acme" with:
      """
      { "data": { "type": "subject-evaluations", "attributes": {"checks": [{"resource": "notes/notebook:nbk_fwd", "permission": "view", "subject": "user:{bob}"}]} } }
      """
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "true"

  Scenario: The JWT the product received is no credential for the platform
    When the product sends on the JWT it received for "alice" with GET "/api/platform/v1/authz/relationships"
    Then the response status is 401

  Scenario: An exchanged JWT does not deliver events
    When the product calls POST "/api/platform/v1/events" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "events", "attributes": {"type": "notes.notebook.created", "actor": {"type": "user", "id": "{alice}"}, "occurredAt": "2026-12-01T10:00:00Z", "data": {}}}}
      """
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"

  Scenario: Asking for a relation on a resource of another tenant reveals nothing
    Given the relationship "notes/notebook:nbk_globex#tenant@tenant:{globex}" exists
    And the relationship "notes/notebook:nbk_globex#reader@user:*" exists
    When the product calls POST "/api/platform/v1/authz/subject-evaluations" on the platform for "acme" with:
      """
      { "data": { "type": "subject-evaluations", "attributes": {"checks": [
        {"resource": "notes/notebook:nbk_globex", "permission": "reader", "subject": "user:{alice}"},
        {"resource": "notes/notebook:nbk_globex", "permission": "view", "subject": "user:{alice}"}
      ]} } }
      """
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "false"
    And the response value "/data/attributes/results/1/isAllowed" is "false"
    When the product calls GET "/api/platform/v1/authz/subject-resources?filter[type]=notes/notebook&filter[permission]=reader&filter[subject]=user:{alice}" on the platform for "acme"
    Then the response status is 200
    And the response has no value "/data/0"

  Scenario: No permission on the product's resources holds while the product is not enabled
    Given the relationship "notes/notebook:nbk_off#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_off#owner@user:{alice}" exists
    And the product holds a JWT of "alice"
    And the product is not enabled any more for the organization "acme"
    When the product calls POST "/api/platform/v1/authz/evaluations" on the platform with the JWT of "alice" and:
      """
      { "data": { "type": "evaluations", "attributes": {"checks": [{"resource": "notes/notebook:nbk_off", "permission": "view"}]} } }
      """
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "false"
    When the product calls GET "/api/platform/v1/authz/resources?filter[type]=notes/notebook&filter[permission]=view" on the platform with the JWT of "alice"
    Then the response status is 200
    And the response has no value "/data/0"
    When the product is enabled again for the organization "acme"
    And the product calls GET "/api/platform/v1/authz/resources?filter[type]=notes/notebook&filter[permission]=view" on the platform with the JWT of "alice"
    Then the response value "/data/0/id" is "nbk_off"

  Scenario: An unknown permission is the caller's mistake
    When the product calls POST "/api/platform/v1/authz/subject-evaluations" on the platform for "acme" with:
      """
      { "data": { "type": "subject-evaluations", "attributes": {"checks": [{"resource": "notes/notebook:nbk_nowhere", "permission": "fly", "subject": "user:{alice}"}]} } }
      """
    Then the response status is 400
    And the response value "/errors/0/code" is "invalid_request"

  Scenario: A wildcard subject is refused, as on the platform
    Given the relationship "notes/notebook:nbk_w#tenant@tenant:{acme}" exists
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_w", "relation": "reader", "subject": "user:*"}}]} } }
      """
    Then the response status is 400
    And the response value "/errors/0/code" is "invalid_request"
    And the response value "/errors/0/title" is "Bad Request"
    And the response value "/errors/0/source/pointer" is "/data/attributes/updates/0/relationship/subject"
    And SpiceDB has no relationship "notes/notebook:nbk_w#reader@user:*"
    When the product calls POST "/api/platform/v1/authz/subject-evaluations" on the platform for "acme" with:
      """
      { "data": { "type": "subject-evaluations", "attributes": {"checks": [{"resource": "notes/notebook:nbk_w", "permission": "view", "subject": "service_account:*"}]} } }
      """
    Then the response status is 400
    And the response value "/errors/0/source/pointer" is "/data/attributes/checks/0/subject"
    When the product calls GET "/api/platform/v1/authz/relationships?filter[subject]=user:*" on the platform for "acme"
    Then the response status is 400
    And the response value "/errors/0/source/parameter" is "filter[subject]"
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:*", "relation": "tenant", "subject": "tenant:{acme}"}}]} } }
      """
    Then the response status is 400
    And the response value "/errors/0/source/pointer" is "/data/attributes/updates/0/relationship/resource"

  Scenario: A wildcard in a filter, a delete, a lookup or one update of a batch is refused
    Given the relationship "notes/notebook:nbk_w#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_w#reader@user:*" exists
    Then SpiceDB has the relationship "notes/notebook:nbk_w#reader@user:*"
    When the product calls DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[subject]=user:*" on the platform for "acme"
    Then the response status is 400
    And the response value "/errors/0/source/parameter" is "filter[subject]"
    And SpiceDB has the relationship "notes/notebook:nbk_w#tenant@tenant:{acme}"
    When the product calls GET "/api/platform/v1/authz/subject-resources?filter[type]=notes/notebook&filter[permission]=view&filter[subject]=user:*" on the platform for "acme"
    Then the response status is 400
    And the response value "/errors/0/source/parameter" is "filter[subject]"
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [
        {"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_w", "relation": "owner", "subject": "user:{alice}"}},
        {"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_w", "relation": "reader", "subject": "service_account:*"}}
      ]} } }
      """
    Then the response status is 400
    And the response value "/errors/0/source/pointer" is "/data/attributes/updates/1/relationship/subject"
    And SpiceDB has no relationship "notes/notebook:nbk_w#owner@user:{alice}"

  Scenario: A repeated query parameter counts with its last value, as on the platform
    Given the relationship "notes/notebook:nbk_r#tenant@tenant:{acme}" exists
    When the product calls GET "/api/platform/v1/authz/relationships?filter[subject]=user:{alice}&filter[subject]=user:*" on the platform for "acme"
    Then the response status is 400
    And the response value "/errors/0/source/parameter" is "filter[subject]"
    When the product calls DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[subject]=tenant:{acme}&filter[subject]=user:*" on the platform for "acme"
    Then the response status is 400
    And SpiceDB has the relationship "notes/notebook:nbk_r#tenant@tenant:{acme}"

  Scenario: The authorisation API refuses what its API document does not declare
    Given the relationship "notes/notebook:nbk_u#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_u#owner@user:{alice}" exists
    When the product calls DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[resourceID]=nbk_u&filter[relation]=owner" on the platform for "acme"
    Then the response status is 400
    And the response content type is "application/vnd.api+json"
    And the response value "/errors/0/code" is "invalid_request"
    And the response value "/errors/0/source/parameter" is "filter[resourceID]"
    And SpiceDB has the relationship "notes/notebook:nbk_u#owner@user:{alice}"
    When the product calls GET "/api/platform/v1/authz/subject-resources?filter[type]=Notes&filter[permission]=view&filter[subject]=user:{alice}" on the platform for "acme"
    Then the response status is 400
    And the response value "/errors/0/source/parameter" is "filter[type]"
    When the product calls GET "/api/platform/v1/authz/relationships?filter[resourceType]=Notes" on the platform for "acme"
    Then the response status is 400
    And the response value "/errors/0/source/parameter" is "filter[resourceType]"
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform as "text/plain" for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_u", "relation": "reader", "subject": "user:{bob}"}}]} } }
      """
    Then the response status is 415
    And the response value "/errors/0/source/header" is "Content-Type"
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_u", "relation": "reader", "subject": "user:{bob}", "expiresAt": "tomorrow"}}]} } }
      """
    Then the response status is 400
    And the response value "/errors/0/source/pointer" is "/data/attributes/updates/0/relationship/expiresAt"
    And SpiceDB has no relationship "notes/notebook:nbk_u#reader@user:{bob}"

  Scenario: The product reads only relationships of its namespace and tenant
    Given the relationship "notes/notebook:nbk_a#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_g#tenant@tenant:{globex}" exists
    When the product calls GET "/api/platform/v1/authz/relationships" on the platform for "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/resource" is "notes/notebook:nbk_a"
    And the response has no value "/data/1"

  Scenario: A product cannot claim a resource of another tenant
    Given the relationship "notes/notebook:nbk_g#tenant@tenant:{globex}" exists
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_g", "relation": "tenant", "subject": "tenant:{acme}"}}]} } }
      """
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_not_held"
    And SpiceDB has no relationship "notes/notebook:nbk_g#tenant@tenant:{acme}"

  Scenario: A retried write with the same Idempotency-Key is answered once more
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform with the key "write-1" for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "create", "relationship": {"resource": "notes/notebook:nbk_i", "relation": "tenant", "subject": "tenant:{acme}"}}]} } }
      """
    Then the response status is 201
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform with the key "write-1" for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "create", "relationship": {"resource": "notes/notebook:nbk_i", "relation": "tenant", "subject": "tenant:{acme}"}}]} } }
      """
    Then the response status is 201
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform with the key "write-1" for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_j", "relation": "tenant", "subject": "tenant:{acme}"}}]} } }
      """
    Then the response status is 422
    And the response value "/errors/0/code" is "idempotency_key_reused"

  Scenario: Events are validated, recorded once and refused with other content
    When the product calls POST "/api/platform/v1/events" on the platform with the key "event-invalid" for "acme" with:
      """
      {"data": {"type": "events", "attributes": {"type": "notes.notebook.created", "actor": {"type": "user", "id": "{alice}"}, "occurredAt": "yesterday", "data": {}}}}
      """
    Then the response status is 400
    When the product calls POST "/api/platform/v1/events" on the platform with the key "event-foreign" for "acme" with:
      """
      {"data": {"type": "events", "attributes": {"type": "wiki.page.published", "actor": {"type": "user", "id": "{alice}"}, "occurredAt": "2026-12-01T10:00:00Z", "data": {}}}}
      """
    Then the response status is 422
    When the product calls POST "/api/platform/v1/events" on the platform with the key "event-deleted" for "acme" with:
      """
      {"data": {"type": "events", "attributes": {"type": "notes.notebook.deleted", "actor": {"type": "user", "id": "{alice}"}, "occurredAt": "2026-12-01T10:00:00Z", "data": {"notebookId": "nbk_1"}}}}
      """
    Then the response status is 201
    When the product calls POST "/api/platform/v1/events" on the platform with the key "event-deleted" for "acme" with:
      """
      {"data": {"type": "events", "attributes": {"type": "notes.notebook.deleted", "actor": {"type": "user", "id": "{alice}"}, "occurredAt": "2026-12-01T10:00:00Z", "data": {"notebookId": "nbk_1"}}}}
      """
    Then the response status is 200
    When the product calls POST "/api/platform/v1/events" on the platform with the key "event-deleted" for "acme" with:
      """
      {"data": {"type": "events", "attributes": {"type": "notes.notebook.deleted", "actor": {"type": "user", "id": "{alice}"}, "occurredAt": "2026-12-01T10:00:00Z", "data": {"notebookId": "nbk_2"}}}}
      """
    Then the response status is 409
    And the platform received the event "notes.notebook.deleted" with:
      """
      {"tenantId": "{acme}", "data": {"notebookId": "nbk_1"}}
      """

  Scenario: A product that is not enabled gets no credential
    Given the product "notes" is not enabled for the organization "initech"
    Then the product gets no credential for "initech"
    Given the product is not enabled any more for the organization "acme"
    Then the product gets no credential for "acme"

  Scenario: Two tenants claiming one resource at the same time cannot both win
    When the products of "acme" and "globex" claim "notes/notebook:nbk_race" at the same time
    Then exactly one of the last two responses is 201
    And exactly one of the last two responses is 403

  Scenario: A tenant link goes last, so no relationship is left without a tenant
    Given the relationship "notes/notebook:nbk_a#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_a#owner@user:{alice}" exists
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "delete", "relationship": {"resource": "notes/notebook:nbk_a", "relation": "tenant", "subject": "tenant:{acme}"}}]} } }
      """
    Then the response status is 409
    When the product calls DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[relation]=tenant" on the platform for "acme"
    Then the response status is 409
    And SpiceDB has the relationship "notes/notebook:nbk_a#tenant@tenant:{acme}"
    When the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform for "acme" with:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [
        {"operation": "delete", "relationship": {"resource": "notes/notebook:nbk_a", "relation": "owner", "subject": "user:{alice}"}},
        {"operation": "delete", "relationship": {"resource": "notes/notebook:nbk_a", "relation": "tenant", "subject": "tenant:{acme}"}}
      ]} } }
      """
    Then the response status is 201
    And SpiceDB has no relationship "notes/notebook:nbk_a#tenant@tenant:{acme}"

  Scenario: Deleting more than one batch of relationships
    Given 1001 notebooks of "acme" exist
    When the product calls DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook" on the platform for "acme"
    Then the response status is 204
    And SpiceDB has no relationship "notes/notebook:nbk_bulk1000#tenant@tenant:{acme}"
