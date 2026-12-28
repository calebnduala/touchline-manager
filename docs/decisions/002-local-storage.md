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

## Alternatives Considered

| Option | Advantages | Disadvantages for this project |
| --- | --- | --- |
| `localStorage` (chosen) | Built into browsers, straightforward key/value access, persists across page refreshes for the same browser origin, and requires no server or dependency. | Stores string values and is synchronous. Data is limited to that browser and origin, is not shared across devices, and can be cleared or unavailable. It is not a central backup or multi-user store. |
| IndexedDB | Browser-based storage for structured records and larger client-side datasets; operations are asynchronous. It can support more complex offline data needs without a server. | Requires more storage and data-access code than this project's small set of records needs. By itself it is still local to the browser and does not provide shared accounts, cross-device synchronization, or central backups. |
| Backend database accessed through a server/API | Can keep shared records centrally and support server-managed access, synchronization, validation, and backup processes. | Requires a server/API as well as database hosting and operations. It adds development, deployment, security, and maintenance work beyond the current project's local single-user requirements. A browser should access it through an appropriately secured API, not as a direct replacement for local browser storage. |

## Why localStorage Was Chosen

Touchline Manager stores a small amount of fictional club data: player records, match records, and lineup data. The specification requires that these records remain available after refreshing the same browser, but does not require large offline datasets, multiple users, cross-device synchronization, or central backup. `localStorage` meets that persistence requirement with less implementation and setup complexity than IndexedDB or a server-backed database. The implementation uses separate keys for players, matches, lineup data, and its initialization marker, and validates saved data before using it.

## Consequences
- Data remains available in the same browser.
- Data is not automatically synchronized between devices.
- Users can lose their data if browser storage is cleared.
- The application must handle corrupted or unavailable stored data safely.