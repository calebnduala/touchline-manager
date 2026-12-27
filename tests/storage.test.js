const assert = require("node:assert/strict");
const test = require("node:test");
const storageModule = require("../storage.js");

class MemoryStorage {
    constructor(initialValues = {}) {
        this.values = new Map(Object.entries(initialValues));
        this.writes = [];
        this.failingKey = null;
    }

    getItem(key) {
        return this.values.has(key) ? this.values.get(key) : null;
    }

    setItem(key, value) {
        this.writes.push(key);
        if (key === this.failingKey) {
            throw new Error("Storage quota exceeded");
        }
        this.values.set(key, String(value));
    }
}

const keys = storageModule.keys;

test("a confirmed first visit saves fictional sample players and matches before marking initialization", () => {
    const localStorage = new MemoryStorage();
    const state = storageModule.initialize(localStorage);

    assert.equal(state.errors.players, null);
    assert.equal(state.errors.matches, null);
    assert.equal(state.errors.lineup, null);
    assert.equal(state.initializationError, null);
    assert.equal(state.players.length, 11);
    assert.equal(state.matches.length, 3);
    assert.equal(localStorage.getItem(keys.initialized), "true");
    assert.deepEqual(localStorage.writes, [keys.players, keys.matches, keys.lineup, keys.initialized]);
    assert.equal(state.players.every(player => !player.name.includes("Touchline")), true);
    assert.equal(state.matches.every(match => !match.opponent.includes("United")), true);
});

test("existing data is preserved when the application initializes again after refresh", () => {
    const localStorage = new MemoryStorage();
    storageModule.initialize(localStorage);
    const savedPlayers = JSON.parse(localStorage.getItem(keys.players));
    savedPlayers[0].name = "User Edited Keeper";
    localStorage.setItem(keys.players, JSON.stringify(savedPlayers));
    const savedMatches = localStorage.getItem(keys.matches);
    const writesBeforeRefresh = localStorage.writes.length;

    const refreshedState = storageModule.initialize(localStorage);

    assert.equal(refreshedState.players[0].name, "User Edited Keeper");
    assert.equal(refreshedState.matches.length, 3);
    assert.deepEqual(refreshedState.lineup, { formation: "4-3-3", assignments: {} });
    assert.equal(localStorage.getItem(keys.matches), savedMatches);
    assert.equal(localStorage.writes.length, writesBeforeRefresh);
});

test("invalid JSON is reported and left untouched without seeding", () => {
    const corruptPlayers = "[{not valid JSON";
    const localStorage = new MemoryStorage({ [keys.players]: corruptPlayers });

    const state = storageModule.initialize(localStorage);

    assert.match(state.errors.players, /could not be read/i);
    assert.equal(localStorage.getItem(keys.players), corruptPlayers);
    assert.equal(localStorage.getItem(keys.matches), null);
    assert.equal(localStorage.getItem(keys.initialized), null);
    assert.deepEqual(localStorage.writes, []);
});

test("valid JSON with an invalid player structure is reported and preserved", () => {
    const wrongStructure = JSON.stringify({ players: [] });
    const localStorage = new MemoryStorage({ [keys.players]: wrongStructure });

    const state = storageModule.initialize(localStorage);

    assert.match(state.errors.players, /is invalid/i);
    assert.equal(localStorage.getItem(keys.players), wrongStructure);
    assert.equal(localStorage.getItem(keys.matches), null);
    assert.equal(localStorage.getItem(keys.initialized), null);
    assert.deepEqual(localStorage.writes, []);
});

test("player arrays containing malformed records are reported and preserved", () => {
    const malformedPlayers = JSON.stringify([{ id: "player-1", name: "Player One", number: "1", position: "GK" }]);
    const localStorage = new MemoryStorage({ [keys.players]: malformedPlayers });

    const state = storageModule.initialize(localStorage);

    assert.match(state.errors.players, /is invalid/i);
    assert.equal(localStorage.getItem(keys.players), malformedPlayers);
    assert.deepEqual(localStorage.writes, []);
});

test("storage read failures are reported and never trigger first-visit seeding", () => {
    let writeAttempts = 0;
    const unavailableStorage = {
        getItem() {
            throw new Error("Storage is unavailable");
        },
        setItem() {
            writeAttempts += 1;
        }
    };

    const state = storageModule.initialize(unavailableStorage);

    assert.match(state.errors.players, /could not be read/i);
    assert.match(state.errors.matches, /could not be read/i);
    assert.match(state.errors.lineup, /could not be read/i);
    assert.equal(writeAttempts, 0);
});

test("a sample write failure after players are saved does not cause a retry on the next visit", () => {
    const localStorage = new MemoryStorage();
    localStorage.failingKey = keys.matches;

    const firstState = storageModule.initialize(localStorage);

    assert.match(firstState.initializationError, /could not be saved/i);
    assert.notEqual(localStorage.getItem(keys.players), null);
    assert.equal(localStorage.getItem(keys.matches), null);
    assert.equal(localStorage.getItem(keys.initialized), null);

    localStorage.failingKey = null;
    const writesBeforeNextVisit = localStorage.writes.length;
    const nextState = storageModule.initialize(localStorage);

    assert.equal(nextState.initializationError, null);
    assert.equal(nextState.matches.length, 0);
    assert.equal(localStorage.getItem(keys.matches), null);
    assert.equal(localStorage.getItem(keys.initialized), null);
    assert.equal(localStorage.writes.length, writesBeforeNextVisit);
});

test("failed player saves return an error and preserve the stored value", () => {
    const originalPlayers = JSON.stringify([{ id: "user-player", name: "User Player", number: 12, position: "MID" }]);
    const localStorage = new MemoryStorage({ [keys.players]: originalPlayers });
    localStorage.failingKey = keys.players;

    const result = storageModule.savePlayers(localStorage, []);

    assert.equal(result.ok, false);
    assert.match(result.error, /could not be saved/i);
    assert.equal(localStorage.getItem(keys.players), originalPlayers);
});
