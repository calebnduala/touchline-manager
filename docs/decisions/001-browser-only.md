# ADR 001: Browser-Based Application

## Status
Accepted

## Context
Touchline Manager is a football management dashboard for a beginner programming project.

The application needs to manage players, matches, lineups and statistics.

## Decision
The application will run entirely in the browser using HTML, CSS and JavaScript.

Data will be stored using localStorage.

No backend server or external database will be used.

## Reasons
- The application is easier to develop and understand.
- No server setup is required.
- The project remains suitable for a beginner.
- localStorage is sufficient for the planned features.

## Alternatives Considered

| Criterion | Browser-only application (chosen) | Client-server application |
| --- | --- | --- |
| Complexity | Lower for this project's scope: the interface and data handling run in the browser, with no server API or deployment to maintain. | Higher: requires a client, a server/API, and server-side data storage, plus coordination between them. |
| Development time | Shorter for a single-user student project because there is no backend to build or configure. | Longer for this scope because server endpoints, persistence, and client-server error handling would also need implementation and testing. |
| Cost | Can be hosted as static files; no application server or managed database is needed for the current feature set. | Requires hosting and operating server-side services and storage. Actual cost depends on the chosen providers and usage. |
| Scalability | Suitable for a local fictional club manager, but each browser has separate data and there is no shared service to coordinate users. | A server can provide shared data and central coordination. It also introduces operational and capacity planning; scalability is not automatic. |

The client-server option would be more appropriate if users needed shared club data, accounts, or synchronization between devices. It was not selected because those are outside this beginner student project's current requirements, and a backend would add work and operational concerns without supporting a required feature.

## Advantages and Disadvantages

Advantages of the chosen browser-only approach:
- The project has a small setup and deployment footprint and can be served as static files.
- Core interface and business logic can run without a server after the page files have loaded.
- There is no backend service or database to configure, operate, or pay for as part of this project.

Disadvantages and limits:
- Data belongs to the current browser and origin; it is not shared or synchronized between people or devices.
- Browser storage can be cleared, unavailable, or fail, and the application has no central backup or recovery service.
- The browser is not a trusted authority for multi-user authorization or server-side validation.
- Moving to shared multi-user use would require a server-side design and additional operational work.

## Responsibilities in a Real Multi-User Application

These are potential backend responsibilities for a future product, not features implemented by Touchline Manager:
- Authenticate users and manage sessions or tokens.
- Authorize which users can read or change each club's information.
- Store shared player, match, lineup, and statistics data in a server-managed database.
- Provide APIs and synchronize changes between clients and the shared records.
- Perform authoritative server-side validation rather than trusting browser input alone.
- Arrange backups and a tested recovery process for centrally stored data.

## Consequences
- Data is stored locally in the user's browser.
- Data is not automatically shared between devices.
- Clearing browser storage can remove saved application data.
- The application does not require an internet connection after loading.