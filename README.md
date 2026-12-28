# Touchline Manager

Touchline Manager is a browser-based dashboard for managing Touchline FC, a fictional football club. It brings squad, match, player-statistics and tactical-lineup management together in one local application.

Its most distinctive feature is the formation-aware lineup builder. Choose a 4-3-3, 4-4-2 or 4-2-3-1, assign squad members to pitch slots, and the application checks that players fit their positions and are not assigned more than once. A lineup is complete only when all 11 formation slots are filled correctly. Changing formation keeps assignments that still fit and drops incompatible ones.

The application also supports adding, editing and deleting players and matches; recording individual player statistics; ranking goalscorers; and calculating team results and league statistics. Player, match and lineup data are saved in the current browser with `localStorage`.

## Requirements and Installation

### Requirements

- A modern web browser with JavaScript and `localStorage` enabled.
- Node.js with support for the built-in `node:test` runner, only if you want to run the automated tests.
- No package installation, build step, backend or database is required to use the application.

### Run the application

1. Clone this repository using its repository URL, or download and extract the project files.
2. Open the project folder.
3. Open `index.html` in a modern web browser.

The page loads its CSS and JavaScript from files in this repository. Node.js is not needed to open or use the application. Browser support for storage from a `file://` page can vary; if the page cannot save data when opened directly, serve the folder with a static web server and use the same local address each time.

## Project Structure

| Path | Responsibility |
| --- | --- |
| `index.html` | Application page structure and form controls; loads the stylesheet and JavaScript files in dependency order. |
| `style.css` | Layout, colors, typography and responsive presentation. |
| `app.js` | Browser user interface: reads and updates the DOM, handles user actions, and coordinates business logic and storage. |
| `business-logic.js` | Framework-free rules for validation, match results, team statistics, formation slots, lineup validation and goalscorer sorting. Exposes the same logic to the browser and Node tests. |
| `storage.js` | Reads, validates, initializes and saves player, match and lineup data using `localStorage`; uses `business-logic.js` for stored-data validation. Also exports a storage service for the browser UI and tests. |
| `tests/business-logic.test.js` | Automated tests for calculations, input rules, match behavior, lineup rules and goalscorer ordering. Imports `business-logic.js`. |
| `tests/storage.test.js` | Automated tests for initialization, stored-data validation, preservation of corrupt data and storage failures. Imports `storage.js`, which imports `business-logic.js`. |
| `AGENTS.md` | Repository-specific instructions for coding agents and contributors. |
| `.github/skills/feature-workflow/SKILL.md` | Custom agent skill describing the intended feature implementation and testing workflow for this project. |
| `docs/specification.md` | Detailed product requirements, feature rules, storage behavior, validation and deployment target. |
| `docs/decisions/001-browser-only.md` | Decision record for the browser-only application architecture. |
| `docs/decisions/002-local-storage.md` | Decision record for localStorage persistence and its consequences. |
| `docs/decisions/003-vanilla-javascript.md` | Decision record for using vanilla JavaScript without a framework or external library. |
| `LICENSE` | MIT license for this project. |
| `.gitignore` | Files and directories excluded from Git, including dependencies, environment files and editor/OS files. |

### Runtime dependency order

`index.html` loads `business-logic.js` first, then `storage.js`, then `app.js`. The storage module depends on business logic. The UI module depends on both modules. The automated tests load the modules with Node's CommonJS support and do not require a separate test framework.

## Testing

Run all automated tests from the project root:

```bash
node --test
```

Node's test runner discovers both `tests/business-logic.test.js` and `tests/storage.test.js`. Together they cover calculations and validation, match editing/deletion rules, formation and lineup constraints, goalscorer sorting, sample initialization, preservation of existing or invalid stored data, and storage read/write failures.

### Expected success criteria

- The command exits with status code `0`.
- The test runner reports that all discovered tests passed, with `0` failures.
- The final test count is whatever the current test files contain; it can change as tests are added or removed.

Verified in this checkout on 2026-12-28: `node --test` completed with 17 tests, 17 passed and 0 failed.

## Troubleshooting

### The application does not open or looks unstyled

- Open `index.html` from the project root and keep the repository's relative file structure intact.
- Check that `style.css`, `business-logic.js`, `storage.js` and `app.js` are beside `index.html`.
- Make sure JavaScript is enabled and check the browser developer console for loading errors.
- Some browsers restrict `localStorage` on `file://` pages. Serve the folder using a static web server if direct opening does not work. No application build is needed.

### Data is missing, does not persist, or storage errors appear

- Data is stored per browser and site origin. A different browser, profile or local address can have a separate data store.
- Private browsing, browser privacy settings, disabled site storage or clearing site data can prevent persistence or remove saved data.
- The application reports invalid or unavailable stored data and is designed not to automatically delete or replace it. Do not clear browser data if you need to preserve it.
- Reopen the app using the same browser and address, and check that site storage is allowed. If an error remains, review the browser console and storage settings.

### The test command fails

- Run `node --test` from the repository root, not from inside `tests/`.
- If `node` is not recognized, install Node.js and open a new terminal so the updated `PATH` is loaded.
- If the test runner option is unsupported, use a Node.js release that includes the built-in `node:test` runner.
- No `npm install` step is defined for this project; there is no package manifest or external test framework to install.

## Deployment: GitHub Pages

The specification names GitHub Pages as the intended hosting platform. This repository's current deployment status has not been verified; the steps below describe how to publish it, not evidence that it is already online.

1. Push the project files to a GitHub repository that you control. Keep `index.html`, `style.css`, and the JavaScript files at the repository root as they are here.
2. On GitHub, open the repository's **Settings**, then **Pages**.
3. Under the build and deployment settings, choose deployment from a branch.
4. Select the branch containing the project (often the default branch) and the `/ (root)` folder, then save.
5. Wait for the Pages deployment to finish. Use the URL shown in the repository's Pages settings to open the published site.
6. Verify the page and its main workflows at the published URL. GitHub Pages status and URL should be checked in the repository; they are not asserted here.

This is a static site and has no build command or server-side component. Browser data is still local to each visitor's browser; GitHub Pages does not synchronize or centrally store it.

## Sources and Licenses

The project includes a [MIT License](LICENSE), which permits use, copying, modification, distribution, sublicensing and sale subject to retaining the copyright and permission notice. The software is provided without warranty, as stated in the license text.

The application source inspected for this README references local project files only. It does not include or load external JavaScript libraries, icon packs, image assets or web fonts. The stylesheet uses a system font stack. No separate third-party asset attribution or library license was identified in the application files. If external assets or dependencies are added later, record their source and license here.

## GitHub Copilot Agent

The repository contains `AGENTS.md` with project-specific agent instructions and a custom `.github/skills/feature-workflow/SKILL.md` describing an intended workflow: read the specification, plan a focused change, implement it, test normal and edge cases, and report results. Git history shows these workflow documents were added to the repository in a commit titled “Add project documentation and AI workflow.”

These files and that commit verify that agent guidance is part of the project; they do not prove which AI tool was used for particular implementation work or what Copilot Agent contributed. **Project author confirmation required:** state whether GitHub Copilot Agent was used, which tasks it assisted with, and how its output was reviewed. No more specific usage claim is made here without that confirmation.

## Architecture and Limitations

The accepted architecture decisions keep the application in the browser, use vanilla HTML, CSS and JavaScript, and store application data in `localStorage`. This keeps setup small, avoids a server and database, supports offline use after the page files have loaded, and makes the core business rules straightforward to test. The browser-only and storage choices are documented in [ADR 001](docs/decisions/001-browser-only.md), [ADR 002](docs/decisions/002-local-storage.md) and [ADR 003](docs/decisions/003-vanilla-javascript.md).

`localStorage` is built into browsers and keeps data across refreshes for the same browser and origin. It also has important limits: data is confined to that browser/profile, is not synchronized across devices or users, can be removed by the user or browser, and can be unavailable or fail to save. It is not a shared or server-managed database.

The project specification excludes accounts, multiplayer, a backend and external database. In a real multi-user product, backend services would typically own authenticated accounts and authorization, shared and durable player/match/lineup records, server-side validation, synchronization across devices, backup and recovery, and controlled APIs between clients and stored data. Those are possible future responsibilities, not features implemented by this project.

## Further Documentation

- [Project specification](docs/specification.md)
- [Decision records](docs/decisions/)
- [MIT license](LICENSE)