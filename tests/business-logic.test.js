const assert = require("node:assert/strict");
const test = require("node:test");
const businessLogic = require("../business-logic.js");

const today = "2026-12-24";

function makeSquad() {
    return [
        { id: "keeper", name: "Keeper", number: 1, position: "GK" },
        ...Array.from({ length: 4 }, (_, index) => ({
            id: `defender-${index + 1}`,
            name: `Defender ${index + 1}`,
            number: index + 2,
            position: "DEF"
        })),
        ...Array.from({ length: 5 }, (_, index) => ({
            id: `midfielder-${index + 1}`,
            name: `Midfielder ${index + 1}`,
            number: index + 6,
            position: "MID"
        })),
        ...Array.from({ length: 3 }, (_, index) => ({
            id: `forward-${index + 1}`,
            name: `Forward ${index + 1}`,
            number: index + 10,
            position: "FWD"
        }))
    ];
}

function makeCompleteAssignments(formation, players) {
    const remainingPlayers = players.slice();
    return Object.fromEntries(businessLogic.getFormationSlots(formation).map(slot => {
        const playerIndex = remainingPlayers.findIndex(player => player.position === slot.category);
        const [player] = remainingPlayers.splice(playerIndex, 1);
        return [slot.id, player.id];
    }));
}

test("match result and team statistics follow league rules", () => {
    assert.equal(businessLogic.getMatchResult(2, 1), "Win");
    assert.equal(businessLogic.getMatchResult(1, 1), "Draw");
    assert.equal(businessLogic.getMatchResult(0, 3), "Loss");

    const statistics = businessLogic.calculateTeamStatistics([
        { scored: 2, conceded: 1 },
        { scored: 1, conceded: 1 },
        { scored: 0, conceded: 3 }
    ]);

    assert.deepEqual(statistics, {
        matchesPlayed: 3,
        wins: 1,
        draws: 1,
        losses: 1,
        goalsScored: 3,
        goalsConceded: 5,
        leaguePoints: 4,
        winPercentage: 33.3
    });
    assert.equal(businessLogic.calculateTeamStatistics([]).winPercentage, 0);
});

test("player shirt numbers and names are validated at their boundaries", () => {
    const currentPlayers = [{ id: "existing", name: "Existing", number: 10, position: "MID" }];

    assert.equal(businessLogic.validatePlayerInput("New Player", 1, currentPlayers), true);
    assert.equal(businessLogic.validatePlayerInput("New Player", 99, currentPlayers), true);
    assert.equal(businessLogic.validatePlayerInput("Existing Number", 10, currentPlayers), false);
    assert.equal(businessLogic.validatePlayerInput("", 11, currentPlayers), false);
    assert.equal(businessLogic.validatePlayerInput("   ", 11, currentPlayers), false);
    assert.equal(businessLogic.validatePlayerInput("Too Low", 0, currentPlayers), false);
    assert.equal(businessLogic.validatePlayerInput("Too High", 100, currentPlayers), false);
    assert.equal(businessLogic.validatePlayerInput("Same Player", 10, currentPlayers, "existing"), true);
});

test("match inputs accept valid boundaries and reject invalid scores or dates", () => {
    const validBase = { opponent: "United", date: today, scored: 0, conceded: 9999 };

    assert.equal(businessLogic.validateMatch(validBase, today), true);
    assert.equal(businessLogic.validateMatch({ ...validBase, scored: 10000 }, today), false);
    assert.equal(businessLogic.validateMatch({ ...validBase, conceded: -1 }, today), false);
    assert.equal(businessLogic.validateMatch({ ...validBase, scored: 1.5 }, today), false);
    assert.equal(businessLogic.validateMatch({ ...validBase, opponent: "  " }, today), false);
    assert.equal(businessLogic.validateMatch({ ...validBase, date: "2025-02-29" }, today), false);
    assert.equal(businessLogic.validateMatch({ ...validBase, date: "2026-12-25" }, today), false);
});

test("stored match validation works as an Array.every callback", () => {
    const storedMatches = [{
        id: "match-1",
        opponent: "United",
        date: businessLogic.getTodayString(),
        scored: 2,
        conceded: 1,
        createdAt: new Date().toISOString()
    }];

    assert.equal(storedMatches.every(businessLogic.isValidStoredMatch), true);
});

test("match updates preserve ID and creation time and recalculate team statistics", () => {
    const originalMatch = {
        id: "match-1",
        opponent: "United",
        date: today,
        scored: 1,
        conceded: 0,
        createdAt: "2026-12-20T12:00:00.000Z"
    };
    const originalMatches = [originalMatch];
    const editedMatchData = {
        opponent: "City",
        date: today,
        scored: 0,
        conceded: 2,
        id: "different-id",
        createdAt: "2026-12-24T12:00:00.000Z"
    };

    assert.equal(businessLogic.validateMatch(editedMatchData, today), true);
    const updatedMatches = businessLogic.updateMatch(originalMatches, "match-1", editedMatchData);

    assert.deepEqual(originalMatches, [originalMatch]);
    assert.deepEqual(updatedMatches, [{
        id: "match-1",
        opponent: "City",
        date: today,
        scored: 0,
        conceded: 2,
        createdAt: "2026-12-20T12:00:00.000Z"
    }]);
    assert.deepEqual(businessLogic.calculateTeamStatistics(updatedMatches), {
        matchesPlayed: 1,
        wins: 0,
        draws: 0,
        losses: 1,
        goalsScored: 0,
        goalsConceded: 2,
        leaguePoints: 0,
        winPercentage: 0
    });
    assert.equal(businessLogic.updateMatch(originalMatches, "missing-match", editedMatchData).length, 1);
    assert.equal(businessLogic.validateMatch({ ...editedMatchData, scored: -1 }, today), false);
    assert.equal(businessLogic.validateMatch({ ...editedMatchData, date: "2026-12-25" }, today), false);
});

test("deleting a match removes only that match and recalculates team statistics", () => {
    const matches = [
        { id: "win", scored: 2, conceded: 1 },
        { id: "draw", scored: 1, conceded: 1 },
        { id: "loss", scored: 0, conceded: 3 }
    ];

    const remainingMatches = businessLogic.deleteMatch(matches, "win");

    assert.deepEqual(matches.map(match => match.id), ["win", "draw", "loss"]);
    assert.deepEqual(remainingMatches.map(match => match.id), ["draw", "loss"]);
    assert.deepEqual(businessLogic.calculateTeamStatistics(remainingMatches), {
        matchesPlayed: 2,
        wins: 0,
        draws: 1,
        losses: 1,
        goalsScored: 1,
        goalsConceded: 4,
        leaguePoints: 1,
        winPercentage: 0
    });
    assert.equal(businessLogic.deleteMatch(matches, "missing-match").length, matches.length);
});

test("player statistics accept zero and maximum values but reject invalid numbers", () => {
    assert.equal(businessLogic.validatePlayerStatistics({
        appearances: 0,
        goals: 9999,
        assists: 0,
        yellowCards: 9999,
        redCards: 0
    }), true);
    assert.equal(businessLogic.validatePlayerStatistics({
        appearances: 1,
        goals: -1,
        assists: 0,
        yellowCards: 0,
        redCards: 0
    }), false);
    assert.equal(businessLogic.validatePlayerStatistics({
        appearances: 1.5,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0
    }), false);
    assert.equal(businessLogic.validatePlayerStatistics({
        appearances: 10000,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0
    }), false);
});

test("lineup validation enforces formations, positions, uniqueness, and a complete eleven", () => {
    const players = makeSquad();

    for (const formation of Object.keys(businessLogic.formations)) {
        const assignments = makeCompleteAssignments(formation, players);
        assert.equal(Object.keys(assignments).length, 11);
        assert.equal(businessLogic.validateLineupAssignments(formation, assignments, players), true);
        assert.equal(businessLogic.isLineupComplete(formation, assignments, players), true);

        const incompleteAssignments = { ...assignments };
        delete incompleteAssignments[Object.keys(incompleteAssignments)[0]];
        assert.equal(businessLogic.isLineupComplete(formation, incompleteAssignments, players), false);
    }

    const validAssignments = makeCompleteAssignments("4-3-3", players);
    const duplicateAssignments = { ...validAssignments, "FWD-2": validAssignments["FWD-1"] };
    const wrongPositionAssignments = { ...validAssignments, "FWD-1": "keeper" };
    const unknownPlayerAssignments = { ...validAssignments, "FWD-1": "missing-player" };

    assert.equal(businessLogic.validateLineupAssignments("4-3-3", duplicateAssignments, players), false);
    assert.equal(businessLogic.validateLineupAssignments("4-3-3", wrongPositionAssignments, players), false);
    assert.equal(businessLogic.validateLineupAssignments("4-3-3", unknownPlayerAssignments, players), false);
    assert.equal(businessLogic.validateLineupAssignments("invalid-formation", {}, players), false);
});

test("goalscorer sorting is descending and does not change the squad order", () => {
    const players = [
        { id: "second", name: "Second", goals: 2 },
        { id: "first", name: "First", goals: 5 },
        { id: "zero", name: "Zero", goals: 0 }
    ];

    assert.deepEqual(businessLogic.sortGoalscorers(players).map(player => player.id), ["first", "second", "zero"]);
    assert.deepEqual(players.map(player => player.id), ["second", "first", "zero"]);
});