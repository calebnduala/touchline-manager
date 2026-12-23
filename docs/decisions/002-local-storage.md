# ADR 002: Local Storage for Data Persistence

## Status
Accepted

## Context
Touchline Manager needs to save players, matches and tactical lineups.

The data should remain available when the user refreshes the browser.

## Decision
The application will use browser localStorage to save its data.

Separate storage keys will be used for players, matches and lineup data.

## Reasons
- localStorage is built into modern browsers.
- No backend or database is required.
- It is simple to implement and test.
- It is suitable for this project's requirements.

## Consequences
- Data remains available in the same browser.
- Data is not automatically synchronized between devices.
- Users can lose their data if browser storage is cleared.
- The application must handle corrupted or unavailable stored data safely.