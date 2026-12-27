(function(root, createStorage) {
    if (typeof module === "object" && module.exports) {
        module.exports = createStorage(require("./business-logic.js"));
    } else if (root) {
        root.TouchlineStorage = createStorage(root.TouchlineBusinessLogic);
    }
})(typeof globalThis === "undefined" ? this : globalThis, function(businessLogic) {
    "use strict";

    const storageKeys = {
        players: "players",
        matches: "matches",
        lineup: "lineup",
        initialized: "touchlineInitialized"
    };
    function createSampleData() {
        const players = [
            { id: "sample-player-1", name: "Ari Vale", number: 1, position: "GK", appearances: 8, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
            { id: "sample-player-2", name: "Milo Fenwick", number: 2, position: "DEF", appearances: 8, goals: 1, assists: 1, yellowCards: 1, redCards: 0 },
            { id: "sample-player-3", name: "Tavi Rowan", number: 3, position: "DEF", appearances: 7, goals: 0, assists: 1, yellowCards: 1, redCards: 0 },
            { id: "sample-player-4", name: "Niko Bramble", number: 4, position: "DEF", appearances: 8, goals: 1, assists: 0, yellowCards: 0, redCards: 0 },
            { id: "sample-player-5", name: "Ezra Wren", number: 5, position: "DEF", appearances: 6, goals: 0, assists: 1, yellowCards: 2, redCards: 0 },
            { id: "sample-player-6", name: "Oren Bellamy", number: 6, position: "MID", appearances: 8, goals: 2, assists: 2, yellowCards: 1, redCards: 0 },
            { id: "sample-player-7", name: "Soren Kestrel", number: 7, position: "MID", appearances: 7, goals: 1, assists: 2, yellowCards: 0, redCards: 0 },
            { id: "sample-player-8", name: "Luca Moss", number: 8, position: "MID", appearances: 8, goals: 1, assists: 1, yellowCards: 2, redCards: 0 },
            { id: "sample-player-9", name: "Remy Alder", number: 9, position: "FWD", appearances: 8, goals: 5, assists: 1, yellowCards: 0, redCards: 0 },
            { id: "sample-player-10", name: "Cai Thistle", number: 10, position: "FWD", appearances: 6, goals: 3, assists: 2, yellowCards: 1, redCards: 0 },
            { id: "sample-player-11", name: "Jory Flint", number: 11, position: "FWD", appearances: 7, goals: 2, assists: 1, yellowCards: 0, redCards: 0 }
        ];
        const today = businessLogic.getTodayString();
        const matches = [
            { id: "sample-match-1", opponent: "Morrow Vale Athletic", date: today, scored: 2, conceded: 1, createdAt: `${today}T10:00:00.000Z` },
            { id: "sample-match-2", opponent: "Copperfield Rovers", date: today, scored: 1, conceded: 1, createdAt: `${today}T11:00:00.000Z` },
            { id: "sample-match-3", opponent: "Northwind Borough", date: today, scored: 3, conceded: 0, createdAt: `${today}T12:00:00.000Z` }
        ];

        return {
            players: players,
            matches: matches,
            lineup: { formation: "4-3-3", assignments: {} }
        };
    }

    function validateStoredPlayers(players) {
        if (!Array.isArray(players)) {
            return false;
        }

        const playerIds = new Set();
        const shirtNumbers = new Set();

        return players.every(player => {
            if (!businessLogic.validateStoredPlayer(player) ||
                playerIds.has(player.id) || shirtNumbers.has(player.number)) {
                return false;
            }

            playerIds.add(player.id);
            shirtNumbers.add(player.number);
            return true;
        });
    }

    function validateStoredMatches(matches) {
        if (!Array.isArray(matches) || !matches.every(businessLogic.isValidStoredMatch)) {
            return false;
        }
        return new Set(matches.map(match => match.id)).size === matches.length;
    }

    function validateStoredLineup(lineup, players) {
        return Boolean(lineup && typeof lineup === "object" && !Array.isArray(lineup) &&
            Object.keys(lineup).length === 2 &&
            Object.prototype.hasOwnProperty.call(lineup, "formation") &&
            Object.prototype.hasOwnProperty.call(lineup, "assignments") &&
            businessLogic.validateLineupAssignments(lineup.formation, lineup.assignments, players));
    }

    function parseStoredValue(rawValue, validator, keyLabel) {
        if (rawValue === null) {
            return { value: null, error: null };
        }

        try {
            const parsedValue = JSON.parse(rawValue);
            if (!validator(parsedValue)) {
                return { value: null, error: `Saved ${keyLabel} data is invalid. It has not been changed.` };
            }
            return { value: parsedValue, error: null };
        } catch (error) {
            return { value: null, error: `Saved ${keyLabel} data could not be read. It has not been changed.` };
        }
    }

    function saveValue(storage, key, value, label) {
        try {
            storage.setItem(key, JSON.stringify(value));
            return { ok: true, error: null };
        } catch (error) {
            return { ok: false, error: `The ${label} could not be saved. Check your browser storage and try again.` };
        }
    }

    function initialize(storage) {
        const state = {
            players: [],
            matches: [],
            lineup: { formation: "4-3-3", assignments: {} },
            errors: { players: null, matches: null, lineup: null },
            initializationError: null
        };
        let savedValues;
        let initializedMarker;

        try {
            savedValues = {
                players: storage.getItem(storageKeys.players),
                matches: storage.getItem(storageKeys.matches),
                lineup: storage.getItem(storageKeys.lineup)
            };
            initializedMarker = storage.getItem(storageKeys.initialized);
        } catch (error) {
            const message = "Browser storage could not be read. Stored data has not been changed.";
            state.errors.players = message;
            state.errors.matches = message;
            state.errors.lineup = message;
            return state;
        }

        const hasManagedData = Object.values(savedValues).some(value => value !== null);
        const parsedPlayers = parseStoredValue(savedValues.players, validateStoredPlayers, "player");
        const parsedMatches = parseStoredValue(savedValues.matches, validateStoredMatches, "match");
        state.errors.players = parsedPlayers.error;
        state.errors.matches = parsedMatches.error;
        if (parsedPlayers.value !== null) {
            state.players = parsedPlayers.value;
        }
        if (parsedMatches.value !== null) {
            state.matches = parsedMatches.value;
        }

        if (savedValues.lineup !== null) {
            const parsedLineup = parseStoredValue(savedValues.lineup,
                lineup => validateStoredLineup(lineup, state.players), "lineup");
            state.errors.lineup = parsedLineup.error;
            if (parsedLineup.value !== null) {
                state.lineup = parsedLineup.value;
            }
        }

        if (initializedMarker !== null && initializedMarker !== "true") {
            state.initializationError = "The initialization marker is invalid. Sample data was not loaded and stored data was not changed.";
            return state;
        }

        if (initializedMarker !== null || hasManagedData || state.errors.players || state.errors.matches || state.errors.lineup) {
            return state;
        }

        const sampleData = createSampleData();
        const sampleEntries = [
            [storageKeys.players, "players", sampleData.players],
            [storageKeys.matches, "matches", sampleData.matches],
            [storageKeys.lineup, "lineup", sampleData.lineup]
        ];

        try {
            if ([storageKeys.players, storageKeys.matches, storageKeys.lineup, storageKeys.initialized]
                .some(key => storage.getItem(key) !== null)) {
                state.initializationError = "Existing browser data was found during initialization. Sample data was not written.";
                return state;
            }
        } catch (error) {
            state.initializationError = "Browser storage could not be checked before initialization. Sample data was not written.";
            return state;
        }

        for (const [key, stateKey, value] of sampleEntries) {
            const result = saveValue(storage, key, value, stateKey);
            if (!result.ok) {
                state.initializationError = `${result.error} Sample data initialization is incomplete; existing values were not removed.`;
                return state;
            }
            state[stateKey] = value;
        }

        try {
            storage.setItem(storageKeys.initialized, "true");
        } catch (error) {
            state.initializationError = "Sample data was saved, but initialization could not be marked complete. Existing values were not changed.";
        }

        return state;
    }

    function createService(storage) {
        return {
            initialize: () => initialize(storage),
            savePlayers: players => saveValue(storage, storageKeys.players, players, "player data"),
            saveMatches: matches => saveValue(storage, storageKeys.matches, matches, "match data"),
            saveLineup: lineup => saveValue(storage, storageKeys.lineup, lineup, "lineup")
        };
    }

    return {
        keys: storageKeys,
        validateStoredPlayers: validateStoredPlayers,
        validateStoredMatches: validateStoredMatches,
        validateStoredLineup: validateStoredLineup,
        createService: createService,
        initialize: initialize,
        savePlayers: (storage, players) => saveValue(storage, storageKeys.players, players, "player data"),
        saveMatches: (storage, matches) => saveValue(storage, storageKeys.matches, matches, "match data"),
        saveLineup: (storage, lineup) => saveValue(storage, storageKeys.lineup, lineup, "lineup")
    };
});
