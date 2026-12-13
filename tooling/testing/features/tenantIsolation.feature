Feature: The sample product keeps organizations apart
  The two-tenant probes of the contract tests (ADR G-0011 §7.4.11) for the
  sample product: a user of one organization reaches no notebook of
  another, and `checkContractCoverage` checks that every operation that
  addresses a notebook by path was probed.

  Background:
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And "alice" is a user of "acme"
    And "alice" holds the permission "notes.use"
    And "gary" is a user of "globex"
    And "gary" holds the permission "notes.use"
    And "gary" calls POST "/notebooks" on "notes"
    And I remember the response value "/data/id" as "garyNotebook"

  Scenario Outline: A notebook of another organization is not found
    When "alice" calls <method> "/notebooks/{garyNotebook}" on "notes"
    Then the resource of the other organization is not found

    Examples:
      | method |
      | GET    |
      | DELETE |

  Scenario: Lists leave out the other organization
    When "alice" calls GET "/notebooks" on "notes"
    Then the response lists nothing of the other organization

  Scenario: The owner's organization reads and deletes its notebook
    When "gary" calls GET "/notebooks/{garyNotebook}" on "notes"
    Then the response status is 200
    When "gary" calls DELETE "/notebooks/{garyNotebook}" on "notes"
    Then the response status is 204
    When "gary" calls GET "/notebooks/{garyNotebook}" on "notes"
    Then the response status is 404
