# Touchline Manager – Project Specification

## 1. Project Overview

Touchline Manager is a browser-based football club management dashboard for a fictional football club called Touchline FC.

The application allows users to manage a squad, record match results, view statistics and create a tactical lineup.

The application will be built using HTML, CSS and JavaScript. Data will be stored locally in the browser using localStorage.

## 2. Target Audience

The target audience is football enthusiasts who want to manage a fictional football club.

## 3. Design

- Application name: Touchline Manager
- Club name: Touchline FC
- Application language: English
- Theme: Dark mode
- Accent colour: Football-inspired green
- Responsive design for desktop and mobile devices.

## 4. Main Features

### 4.1 Dashboard

The dashboard displays:
- Total number of players.
- Total matches played.
- Wins, draws and losses.
- Goals scored and conceded.
- Recent match results.

### 4.2 Squad Management

Users can:
- Add players.
- View all players.
- Edit player information.
- Delete players.

Each player has:
- Unique ID.
- Name.
- Shirt number.
- Position: GK, DEF, MID or FWD.
- Number of goals.

### 4.3 Tactical Lineup

Users can:
- Choose a formation: 4-3-3, 4-4-2 or 4-2-3-1.
- Assign players to positions on a football pitch.
- Remove players from positions.
- View player names, shirt numbers and positions.

A valid lineup must contain:
- No more than 11 players.
- Exactly one goalkeeper.
- No player assigned more than once.
- Only players who exist in the squad.

An incomplete lineup can be edited but cannot be marked as valid.

### 4.4 Match Management

Users can:
- Add match results.
- View previous matches.
- Edit match information.
- Delete matches.

Each match contains:
- Opponent name.
- Match date.
- Goals scored.
- Goals conceded.
- Match result.

### 4.5 Statistics

The application calculates:
- Total matches.
- Wins, draws and losses.
- Goals scored.
- Goals conceded.
- League points.
- Win percentage.

### 4.6 Individual Player Statistics
Users can:
- View appearances, goals, assists, yellow cards and red cards for each player.
- Edit each player's statistics.
- View a goalscorer ranking ordered by goals scored.

Player statistics are maintained manually and are not calculated from match results. All values must be non-negative whole numbers from 0 to 9999.

## 5. Business Rules

- A win gives 3 points.
- A draw gives 1 point.
- A loss gives 0 points.
- Win percentage = wins divided by total matches, multiplied by 100.
- If there are no matches, win percentage is 0%.
- Shirt numbers must be unique and between 1 and 99.
- Player goals and match scores cannot be negative.
- Player appearances, goals, assists and card totals must be whole numbers from 0 to 9999.
- A valid lineup must follow the lineup rules described above.

## 6. Input Validation

The application must:
- Reject empty player names.
- Reject empty opponent names.
- Reject invalid shirt numbers.
- Reject duplicate shirt numbers.
- Reject negative goals and scores.
- Reject invalid dates.
- Display clear error messages.
- Avoid crashing when invalid information is entered.

## 7. Data Storage

- Use localStorage to save players, matches, formations and lineups.
- Data must remain available after refreshing the browser.
- On a confirmed first visit, load fictional sample players and matches.
- Existing user data must never be overwritten by sample data.
- Do not treat invalid or corrupted localStorage data as a first visit.
- Validate stored data before using it. Show a clear error and preserve stored values when parsing or validation fails.
- Do not automatically delete, repair or overwrite corrupted data.
- If saving player data fails, show a clear error and do not update the in-memory player data.
- Mark initialization complete only after all sample datasets have been saved successfully.
- If sample initialization fails after any managed data has been written, do not retry seeding on a later visit while managed data remains present.
- Store individual player statistics with their player records in the `players` key. Existing players without statistics display zero until their statistics are edited.

## 8. Security and Reliability

- User-provided text must be displayed safely using textContent.
- Do not use innerHTML with untrusted user input.
- Do not store passwords or sensitive personal information.
- The application should handle invalid input without crashing.

## 9. Testing

The application must be tested for:
- Adding, editing and deleting players.
- Adding, editing and deleting matches.
- Viewing, editing and ranking individual player statistics.
- Correct statistics calculations.
- Correct lineup validation.
- Invalid and empty inputs.
- Saving and loading data using localStorage.
- Responsive behaviour on desktop and mobile.

## 10. Deployment

The application will be published online using GitHub Pages.

## 11. Out of Scope

The following features are not included:
- User accounts and login.
- Multiplayer functionality.
- Backend server or external database.
- Real football clubs and real player databases.
- Payment functionality.
- External APIs.

## 12. Technology

- HTML
- CSS
- JavaScript
- localStorage
- Git and GitHub
- GitHub Pages
## 13. Additional Clarifications

### 13.1 Lineup Rules

- A valid lineup must contain exactly 11 players.
- Every valid lineup must contain exactly one goalkeeper.
- Each formation has fixed position counts:
  - 4-3-3: 1 GK, 4 DEF, 3 MID, 3 FWD.
  - 4-4-2: 1 GK, 4 DEF, 4 MID, 2 FWD.
  - 4-2-3-1: 1 GK, 4 DEF, 2 defensive MID, 3 attacking MID and 1 FWD.
- Players can only be assigned to positions matching their player category.
- Incomplete lineups are allowed while editing but cannot be marked as valid.
- A player can only occupy one position.
- Deleting a player automatically removes them from the lineup.

### 13.2 Match Rules

- Match results are calculated automatically from goals scored and conceded.
- More goals scored means a win.
- Equal goals means a draw.
- Fewer goals scored means a loss.
- Users do not enter the result manually.

### 13.3 Player Goals

- Player goal totals are maintained manually.
- Goals are non-negative whole numbers.
- The application does not track individual goal events during matches.

### 13.4 Input Validation

- Names must not be empty after removing leading and trailing spaces.
- Player names and opponent names have a maximum length of 40 characters.
- Shirt numbers must be whole numbers between 1 and 99.
- Shirt numbers must be unique.
- Goals scored, goals conceded and player goals must be non-negative whole numbers.
- Match dates use the YYYY-MM-DD format.
- Invalid input must show a clear error message.

### 13.5 Statistics and Match Ordering

- Recent matches show the latest five matches.
- Matches are ordered by date, newest first.
- Win percentage is rounded to one decimal place.
- If no matches exist, win percentage is 0%.

### 13.6 Data Storage

- Use separate localStorage keys for players, matches and lineup data.
- Missing data is treated as empty data.
- Existing user data must not be overwritten by sample data.
- Sample players and matches are loaded only when all managed data keys and the initialization marker are absent.
- An initialization marker is written only after all sample datasets are saved successfully.
- If stored data is corrupted or has an invalid structure, show an error and preserve it without automatic deletion, repair or replacement.
- Corrupted data and storage read errors must never trigger first-visit seeding.
- If a sample write fails after at least one managed key was written, later visits must not retry seeding while any managed key remains present.
- If saving player data fails, display an error and leave in-memory player data unchanged.
- If saving fails, show a clear error message.

### 13.7 Responsive Testing

- Test the application at a mobile width of 375 pixels.
- Test the application at a desktop width of 1440 pixels.
- All main features must remain usable at both widths.
## 14. Final Business Rule Clarifications

### 14.1 Exact Formation Positions

The 4-2-3-1 formation contains:
- 1 GK
- 4 DEF
- 2 defensive MID
- 3 attacking MID
- 1 FWD

This formation contains exactly 11 players.

The 4-3-3 formation contains:
- 1 GK
- 4 DEF
- 3 MID
- 3 FWD

The 4-4-2 formation contains:
- 1 GK
- 4 DEF
- 4 MID
- 2 FWD

Every pitch slot has a defined position category. Players can only occupy slots matching their category.

### 14.2 Player Position Changes

- If a player's position category changes, their existing lineup assignment is automatically removed.
- The player remains in the squad.
- The lineup must be validated again after the change.

### 14.3 Match Result Storage

- The match result is calculated automatically from the goals scored and conceded.
- It is not a manually editable field.
- The application may calculate the result whenever it displays match information.

### 14.4 Date Rules

- Match dates must be real calendar dates in YYYY-MM-DD format.
- Future match dates are not allowed.
- Matches with the same date are ordered by creation time, newest first.

### 14.5 Shirt Number Editing

- A player may keep their existing shirt number when editing their information.
- A shirt number must remain unique among all other players.

### 14.6 Numeric Limits

- Player goals and match scores must be whole numbers between 0 and 9999.

### 14.7 Corrupted Stored Data

- If stored data cannot be read, display a clear error message.
- Do not automatically delete or overwrite corrupted data.
- Features that depend on the corrupted data remain unavailable until the problem is resolved.

### 14.8 Lineup Validity

- Lineup validity is calculated automatically.
- There is no separate saved valid status or manual validation button.
- A lineup is valid only when all formation and player assignment rules are satisfied.
## 15. Final Edge Cases

### 15.1 Match Creation Time

- Every match receives an original creation timestamp when it is first added.
- Editing a match does not change its original creation timestamp.
- Matches with the same date are ordered by their original creation timestamp, newest first.
- Creation timestamps must use the ISO 8601 format in UTC.
- The timestamp is stored as a string.

### 15.2 Stored Data Validation

- Stored data must have valid JSON and the expected fields and value types.
- Missing required fields or invalid stored values are treated as corrupted data.
- Display a clear error message and do not automatically delete or overwrite corrupted data.

### 15.3 Formation Changes

- Changing formation automatically removes player assignments that do not fit the new formation.
- Assignments that still fit the new formation are kept.
- The lineup validity is recalculated after changing formation.

### 15.4 Match Editing and Deletion

- Editing a match preserves its original unique ID and creation timestamp.
- Match edits use the same opponent, date and score validation as match creation.
- Match result and dashboard statistics are recalculated from the edited match data.
- Cancelling an edit leaves the saved match unchanged.
- Deleting a match requires confirmation and recalculates dashboard statistics after it is removed.
- A match change is reflected in the interface only after its updated match list is successfully saved to localStorage.