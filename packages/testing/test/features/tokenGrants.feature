Feature: The fake platform issues the JWTs of a service
  The product gets a JWT for itself with client credentials and exchanges
  the JWT it received for one of the platform, never sending it on
  (policy § 9.7). The fake platform plays one receiver, the platform, and
  issues JWTs for the way out of the gateway (policy § 9.5 (6)) and, for
  client credentials only, for the secret provider as well.

  Background:
    Given the product "notes" is enabled for the organization "acme"
    And "alice" is a user of "acme"

  Scenario: The product's JWT for itself names the product and no actor
    When the product asks for its own JWT for "acme" for a JWT of "platform"
    Then the response status is 200
    And the issued JWT has the claim "sub" "notes"
    And the issued JWT has the claim "aud" "platform"
    And the issued JWT has the claim "tenantId" "{acme}"
    And the issued JWT has no claim "act"

  Scenario: The product's JWT for the way out of the gateway names the gateway as receiver
    When the product asks for its own JWT for "acme" for a JWT of "gateway"
    Then the response status is 200
    And the issued JWT has the claim "sub" "notes"
    And the issued JWT has the claim "aud" "gateway"
    And the issued JWT has the claim "tenantId" "{acme}"

  Scenario: The product's JWT for the secret provider names the provider as receiver
    When the product asks for its own JWT for "acme" for a JWT of "secret-provider"
    Then the response status is 200
    And the issued JWT has the claim "sub" "notes"
    And the issued JWT has the claim "aud" "secret-provider"
    And the issued JWT has the claim "tenantId" "{acme}"

  Scenario: An exchanged JWT is never one for the secret provider
    When the product exchanges the JWT of "alice" for a JWT of "secret-provider"
    Then the response status is 400
    And the response value "/error" is "invalid_target"

  Scenario: An exchanged JWT keeps the caller and names the product as actor
    When the product exchanges the JWT of "alice" for a JWT of "platform"
    Then the response status is 200
    And the response value "/issued_token_type" is "urn:ietf:params:oauth:token-type:access_token"
    And the response value "/expires_in" is "60"
    And the issued JWT has the claim "sub" "{alice}"
    And the issued JWT has the claim "act" "{\"sub\":\"notes\"}"
    And the issued JWT has the claim "aud" "platform"
    And the issued JWT has the claim "client_id" "notes"
    And the issued JWT has the claim "tenantId" "{acme}"

  Scenario: The platform takes the caller of an exchanged JWT as subject
    Given the relationship "notes/notebook:nbk_x#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_x#owner@user:{alice}" exists
    When the product exchanges the JWT of "alice" for a JWT of "platform"
    And the product calls POST "/api/platform/v1/authz/evaluations" on the platform with the issued JWT and:
      """
      { "data": { "type": "evaluations", "attributes": {"checks": [
        {"resource": "notes/notebook:nbk_x", "permission": "view"}
      ]} } }
      """
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "true"

  Scenario: An exchanged JWT gives the product no permission for the user
    Given the relationship "notes/notebook:nbk_y#tenant@tenant:{acme}" exists
    When the product exchanges the JWT of "alice" for a JWT of "platform"
    And the product calls POST "/api/platform/v1/authz/relationship-updates" on the platform with the issued JWT and:
      """
      { "data": { "type": "relationship-updates", "attributes": {"updates": [{"operation": "touch", "relationship": {"resource": "notes/notebook:nbk_y", "relation": "owner", "subject": "user:{alice}"}}]} } }
      """
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"
    And SpiceDB has no relationship "notes/notebook:nbk_y#owner@user:{alice}"

  Scenario: Only a JWT the product received can be exchanged
    When the product exchanges its own JWT for "acme" for a JWT of "platform"
    Then the response status is 400
    And the response value "/error" is "invalid_grant"

  Scenario: The fake platform knows no other receiver
    When the product exchanges the JWT of "alice" for a JWT of "wiki"
    Then the response status is 400
    And the response value "/error" is "invalid_target"
