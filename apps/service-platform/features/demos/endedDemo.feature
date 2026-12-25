@replica
Feature: The address of an ended demo says that the demo has ended
  A demo that is marked for deletion or being deleted has ended. The gateway's
  lookup of its address then has `endedDemo`: the language of the demo, the day
  until which its data is kept (`platform.demos.keptAfterEnd` after the mark)
  and where people ask (`platform.demos.contactUrl`), and nothing else. The
  page shows exactly that. A customer never gets it, whatever the status.

  Background:
    Given "olga" is signed in as an operator

  Scenario: An ended demo names the day and the contact until its deletion starts, then only the contact
    Given a platform that keeps the data of an ended demo for "30d" and names the contact address "https://example.com/contact"
    And the service of the scenario created the demo "tryout" with the owner "bob"
    And "olga" sets the status of tenant "tryout" to "deletion_due"
    And I remember the response value "/data/attributes/markedForDeletionAt" as "markedAt"
    And I remember the day 30 days after "{markedAt}" as "keptUntil"
    When I send GET "/some/page" to tenant "tryout"
    Then the response status is 403
    And the response header "Content-Type" is "text/html; charset=utf-8"
    And the response text contains '<html lang="en">'
    And the response text contains "This demo has ended"
    And the response text contains "We keep its data until <time datetime="
    And the response text contains 'href="https://example.com/contact"'
    And the response text contains no "{tryout.slug}"
    When I send GET "/api/platform/v1/organization" to tenant "tryout"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    Given the requests of the scenario go to that platform behind its gateway
    And the request header "X-Fundus-Lookup" is "address"
    And the request header "X-Fundus-Admission" is "1"
    When I send GET "/" to tenant "tryout"
    Then the response value "/isSuspended" is "true"
    And the response value "/endedDemo/locale" is "en"
    And the response value "/endedDemo/keptUntil" is "{keptUntil}"
    And the response value "/endedDemo/contactUrl" is "https://example.com/contact"
    Given the requests of the scenario go through the gateway of that platform again
    And 1500 milliseconds pass
    And "olga" sets the status of tenant "tryout" to "being_deleted"
    When I send GET "/" to tenant "tryout"
    Then the response status is 403
    And the response text contains "This demo has ended"
    And the response text contains no "<time"
    # The services still find the token endpoint and confirm the deletion.
    When I send GET "/.well-known/oauth-authorization-server" to tenant "tryout"
    Then the response text contains no "This demo has ended"

  Scenario: The page is in the language of the demo and names no day that has passed
    Given a platform that keeps the data of an ended demo for "1ms" and names the contact address "mailto:demos@example.com"
    And the service of the scenario created the demo "tryout" with the owner "bob"
    And "bob" sends GET "/api/platform/v1/organization" to tenant "tryout"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{tryout.id}", "attributes": { "defaultLocale": "de" } } }
      """
    And "bob" sends PATCH "/api/platform/v1/organization" to tenant "tryout"
    And "olga" sets the status of tenant "tryout" to "deletion_due"
    When I send GET "/" to tenant "tryout"
    Then the response status is 403
    And the response text contains '<html lang="de">'
    And the response text contains "Diese Demo ist beendet"
    And the response text contains 'href="mailto:demos@example.com"'
    And the response text contains no "<time"

  Scenario: A customer and a demo that is only suspended keep the page of a suspended organization
    Given a platform that keeps the data of an ended demo for "30d" and names the contact address "https://example.com/contact"
    And the service of the scenario created the organization "customer" with the owner "alice"
    And the service of the scenario created the demo "paused" with the owner "bob"
    And "olga" sets the status of tenant "customer" to "deletion_due"
    And "olga" sets the status of tenant "paused" to "suspended"
    When I send GET "/" to tenant "customer"
    Then the response status is 403
    And the response text contains "This organisation is suspended"
    And the response text contains no "example.com"
    When I send GET "/" to tenant "paused"
    Then the response status is 403
    And the response text contains "This organisation is suspended"
    And the response text contains no "example.com"
    Given 1500 milliseconds pass
    And "olga" sets the status of tenant "customer" to "being_deleted"
    And the requests of the scenario go to that platform behind its gateway
    And the request header "X-Fundus-Lookup" is "address"
    And the request header "X-Fundus-Admission" is "1"
    When I send GET "/" to tenant "customer"
    Then the response value "/isSuspended" is "false"
    And the response has no value "/endedDemo"
