# ADR 003: Vanilla JavaScript

## Status
Accepted

## Context
Touchline Manager requires interactive features such as player management, match management, statistics and tactical lineups.

## Decision
The application will use vanilla JavaScript without frameworks or external libraries.

## Reasons
- The project remains beginner-friendly.
- HTML, CSS and JavaScript are sufficient for the required features.
- No additional dependencies are needed.
- The developer can better understand the underlying programming concepts.

## Alternatives Considered

| Criterion | Vanilla JavaScript (chosen) | React |
| --- | --- | --- |
| Learning value | Practices browser APIs, DOM updates, events, and JavaScript module boundaries directly. | Teaches React's component model and ecosystem in addition to JavaScript, but adds framework concepts before they are needed for this project. |
| Complexity | Fewer concepts and no framework setup for the current page and feature set. | Adds component and state-management conventions; typically also adds project tooling and framework dependencies. |
| Dependencies | No external JavaScript framework or library is required by the application. | Requires the React packages and a way to serve or bundle the application, depending on the chosen setup. |
| Maintainability | The current code separates page behavior, business logic, and storage into distinct files. Direct DOM handling can become harder to organize as an interface grows. | Reusable components and declarative UI patterns can help organize a larger interface, but introduce conventions and abstractions that also need to be maintained. |
| Project size and scope | A good fit for this small, single-page student project with a limited set of screens and no build step. | More compelling as UI size, reuse, and interaction complexity grow; the current requirements do not need that additional structure. |

React was considered as a representative framework alternative, not as an implemented dependency. Vanilla JavaScript was chosen to keep the current project small, avoid setup and dependency overhead, and make the browser fundamentals visible while still allowing the code to be organized into separate files.

## Consequences
- More functionality must be implemented manually.
- The project has fewer external dependencies.
- The code must be organized carefully to remain maintainable.