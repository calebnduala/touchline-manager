# Bug Report: Player-Edit Cancellation Does Not Stop Editing

## 1. Bug title

Cancelling one of the player-edit prompts continues the editing process instead of stopping it.

## 2. Error/observed behavior

Cancelling one of the three player-edit prompts could allow the editing process to continue. The application could show an invalid-information alert after cancellation.

No JavaScript exception or console error was documented.

## 3. Reproduction steps

1. Open the squad in Touchline Manager.
2. Select a player and start editing the player.
3. Cancel the player-name prompt, shirt-number prompt, or position prompt.
4. Observe that the editing process could continue and potentially display an invalid-information alert.

## 4. Hypotheses

- The `prompt()` result was not being checked before validation continued.
- A cancelled prompt's `null` value was being interpreted as invalid player input.
- Cancelling the shirt-number prompt could allow the value to proceed through numeric conversion and validation.

## 5. Root cause

The code did not check whether `prompt()` returned `null` before continuing with validation and updating the player.

Because cancellation was not recognized explicitly, cancellation values could enter the normal validation flow instead of stopping the edit operation.

## 6. Fix

`app.js` now checks the result of each of the three player-edit prompts immediately. If any prompt returns `null`, the edit handler returns before validation or saving occurs.

## 7. Verification and regression-test status

Manual testing confirmed that cancelling each of the three prompts:

- Stops the player-editing process immediately.
- Shows no validation alert.
- Leaves the player's saved data unchanged.

No automated regression test was added for this bug.
