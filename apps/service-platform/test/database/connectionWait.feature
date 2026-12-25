Feature: A transaction does not wait for a connection for good
  The pool of the platform has `database.poolSize` connections. A transaction
  or query that gets none within `database.connectionWait` fails with `503`
  `database_unavailable` and is counted, so that work which takes a second
  connection while it holds one ends by itself instead of stopping the
  platform for everybody. Only the wait is limited, never the work. The
  service also reports each second connection at once, free or not; every
  scenario of the platform fails on such a report.

  Scenario: Transactions that wait for each other fail, and the pool serves again
    Given a pool of 2 connections for which a transaction waits 500 milliseconds
    When 2 transactions of that pool are open and each opens another one
    Then each of them fails with "database_unavailable" and none of the others runs
    And 2 waits for a connection were counted
    And a transaction of that pool runs

  Scenario: A query outside a transaction waits no longer either
    Given a pool of 1 connections for which a transaction waits 500 milliseconds
    When a transaction of that pool is open and a query asks for a connection
    Then the query fails with "database_unavailable"
    And 1 waits for a connection were counted
    And a transaction of that pool runs

  Scenario: A query and a transaction that have their connection take as long as they need
    Given a pool of 2 connections for which a transaction waits 500 milliseconds
    When a query and a transaction of that pool each take 1500 milliseconds
    Then both end without an error
    And 0 waits for a connection were counted

  Scenario: A second connection inside a transaction is reported although one is free
    Given a pool of 5 connections for which a transaction waits 500 milliseconds
    When a transaction of that pool takes another transaction and a query of the pool
    Then 2 nested connections are reported, one of them for "select 2 as nested"
    And 0 waits for a connection were counted

  Scenario: Work that outlives its transaction and a savepoint are not reported
    Given a pool of 5 connections for which a transaction waits 500 milliseconds
    When a transaction of that pool uses a savepoint and starts work that asks for a connection after its end
    Then 0 nested connections are reported

  Scenario: The count is on the Prometheus endpoint from the start
    Then the Prometheus endpoint shows "fundus_platform_database_connection_wait_exceeded_total"
