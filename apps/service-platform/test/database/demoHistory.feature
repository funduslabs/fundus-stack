Feature: The database keeps the hand-over and the people of a demo
  Migration 0057 added when a demo was handed over and how many people it has
  had. Neither is known for a demo that was handed over before, and it stays
  that way. The table lets nobody move a hand-over or lower the number.

  Scenario: People who join a demo at the same moment are all counted
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    When "carla" and "dora" accept their invitations of "bob" to "tryout" at the same moment
    And "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response value "/data/attributes/peopleCount" is "3"
    When "bob" creates the users "erik" and "finn" in "tryout" at the same moment
    And "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response value "/data/attributes/peopleCount" is "5"

  Scenario: Nobody moves the hand-over or lowers the number of people
    Given an organization "customer" with the owner "alice"
    And a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    Then the database refuses to set "handed_over_at = now()" for tenant "tryout" with "tenancy_tenant_demo_history"
    And the database refuses to set "handed_over_at = null" for tenant "tryout" with "tenancy_tenant_demo_history"
    And the database refuses to set "people_count = 0" for tenant "tryout" with "tenancy_tenant_demo_history"
    And the database refuses to set "people_count = null" for tenant "tryout" with "tenancy_tenant_demo_history"
    And the database refuses to set "people_count = 0" for tenant "customer" with "tenancy_tenant_demo_history"

  @replica
  Scenario: What happened in a demo of an earlier version is not known
    Given an empty database
    And the database is migrated up to "0056_proxy_route"
    And the database has the demo "operated" in the phase "handed_over"
    And the database has the demo "filled" in the phase "filling"
    And the database has the demo "closed" in the phase "closing"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And the hand-over of the demo "operated" is unknown and its number of people is unknown
    And the hand-over of the demo "filled" is unknown and its number of people is 0
    And the hand-over of the demo "closed" is unknown and its number of people is 0
    And the database refuses to set "handed_over_at = now()" for tenant "operated" with "tenancy_tenant_demo_history"
    And the database refuses to set "people_count = 1" for tenant "operated" with "tenancy_tenant_demo_history"
