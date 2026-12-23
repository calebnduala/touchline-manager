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

## Consequences
- Data is stored locally in the user's browser.
- Data is not automatically shared between devices.
- Clearing browser storage can remove saved application data.
- The application does not require an internet connection after loading.