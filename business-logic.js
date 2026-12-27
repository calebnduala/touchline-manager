(function(root, createBusinessLogic) {
    const businessLogic = createBusinessLogic();

    if (typeof module === "object" && module.exports) {
        module.exports = businessLogic;
    }

    if (root) {
        root.TouchlineBusinessLogic = businessLogic;
    }
})(typeof globalThis === "undefined" ? this : globalThis, function() {
    "use strict";

    const formations = {
        "4-3-3": [
            { label: "Forwards", category: "FWD", slots: ["FWD-1", "FWD-2", "FWD-3"] },
            { label: "Midfield", category: "MID", slots: ["MID-1", "MID-2", "MID-3"] },
            { label: "Defence", category: "DEF", slots: ["DEF-1", "DEF-2", "DEF-3", "DEF-4"] },
            { label: "Goalkeeper", category: "GK", slots: ["GK-1"] }
        ],
        "4-4-2": [
            { label: "Forwards", category: "FWD", slots: ["FWD-1", "FWD-2"] },
            { label: "Midfield", category: "MID", slots: ["MID-1", "MID-2", "MID-3", "MID-4"] },
            { label: "Defence", category: "DEF", slots: ["DEF-1", "DEF-2", "DEF-3", "DEF-4"] },
            { label: "Goalkeeper", category: "GK", slots: ["GK-1"] }
        ],
        "4-2-3-1": [
            { label: "Forward", category: "FWD", slots: ["FWD-1"] },
            { label: "Attacking Midfield", category: "MID", slots: ["MID-3", "MID-4", "MID-5"] },
            { label: "Defensive Midfield", category: "MID", slots: ["MID-1", "MID-2"] },
            { label: "Defence", category: "DEF", slots: ["DEF-1", "DEF-2", "DEF-3", "DEF-4"] },
            { label: "Goalkeeper", category: "GK", slots: ["GK-1"] }
        ]
    };

    const playerStatisticFields = ["appearances", "goals", "assists", "yellowCards", "redCards"];

    function getTodayString(date = new Date()) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    }

    function isValidMatchDate(date, today = getTodayString()) {
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return false;
        }

        const parsedDate = new Date(`${date}T00:00:00Z`);
        return !Number.isNaN(parsedDate.getTime()) &&
            parsedDate.toISOString().slice(0, 10) === date &&
            date <= today;
    }

    function validatePlayerInput(name, number, players, playerId = null) {
        return typeof name === "string" &&
            name.trim().length > 0 &&
            name.trim().length <= 40 &&
            Number.isInteger(number) &&
            number >= 1 &&
            number <= 99 &&
            Array.isArray(players) &&
            !players.some(player => player.id !== playerId && player.number === number);
    }

    function validatePlayerStatistics(statistics) {
        return statistics !== null &&
            typeof statistics === "object" &&
            playerStatisticFields.every(field => Number.isInteger(statistics[field]) &&
                statistics[field] >= 0 && statistics[field] <= 9999);
    }

    function validateStoredPlayer(player) {
        return player !== null &&
            typeof player === "object" &&
            !Array.isArray(player) &&
            typeof player.id === "string" &&
            player.id.trim().length > 0 &&
            typeof player.name === "string" &&
            player.name.trim().length > 0 &&
            player.name.trim().length <= 40 &&
            Number.isInteger(player.number) &&
            player.number >= 1 &&
            player.number <= 99 &&
            ["GK", "DEF", "MID", "FWD"].includes(player.position) &&
            playerStatisticFields.every(field => player[field] === undefined ||
                (Number.isInteger(player[field]) && player[field] >= 0 && player[field] <= 9999));
    }

    function validateMatch(match, today = getTodayString()) {
        return match !== null &&
            typeof match === "object" &&
            typeof match.opponent === "string" &&
            match.opponent.trim().length > 0 &&
            match.opponent.trim().length <= 40 &&
            isValidMatchDate(match.date, today) &&
            Number.isInteger(match.scored) &&
            match.scored >= 0 && match.scored <= 9999 &&
            Number.isInteger(match.conceded) &&
            match.conceded >= 0 && match.conceded <= 9999;
    }

    function isValidStoredMatch(match) {
        return validateMatch(match) &&
            typeof match.id === "string" &&
            typeof match.createdAt === "string" &&
            !Number.isNaN(Date.parse(match.createdAt));
    }

    function updateMatch(matches, matchId, updatedFields) {
        return matches.map(match => match.id === matchId
            ? { ...match, ...updatedFields, id: match.id, createdAt: match.createdAt }
            : match);
    }

    function deleteMatch(matches, matchId) {
        return matches.filter(match => match.id !== matchId);
    }

    function getMatchResult(scored, conceded) {
        if (scored > conceded) {
            return "Win";
        }
        if (scored === conceded) {
            return "Draw";
        }
        return "Loss";
    }

    function calculateTeamStatistics(matches) {
        const wins = matches.filter(match => getMatchResult(match.scored, match.conceded) === "Win").length;
        const draws = matches.filter(match => getMatchResult(match.scored, match.conceded) === "Draw").length;
        const losses = matches.filter(match => getMatchResult(match.scored, match.conceded) === "Loss").length;
        const totalMatches = matches.length;

        return {
            matchesPlayed: totalMatches,
            wins: wins,
            draws: draws,
            losses: losses,
            goalsScored: matches.reduce((total, match) => total + match.scored, 0),
            goalsConceded: matches.reduce((total, match) => total + match.conceded, 0),
            leaguePoints: wins * 3 + draws,
            winPercentage: totalMatches === 0 ? 0 : Number(((wins / totalMatches) * 100).toFixed(1))
        };
    }

    function getFormationSlots(formation) {
        if (!formations[formation]) {
            return [];
        }

        return formations[formation].flatMap(line => line.slots.map((id, index) => ({
            id: id,
            category: line.category,
            label: `${line.label} ${index + 1}`
        })));
    }

    function validateLineupAssignments(formation, assignments, players) {
        if (!formations[formation] || !assignments || typeof assignments !== "object" ||
            Array.isArray(assignments) || !Array.isArray(players)) {
            return false;
        }

        const slots = getFormationSlots(formation);
        const assignedPlayerIds = [];

        return Object.entries(assignments).every(([slotId, playerId]) => {
            const slot = slots.find(currentSlot => currentSlot.id === slotId);
            const player = players.find(currentPlayer => currentPlayer.id === playerId);
            if (!slot || typeof playerId !== "string" || !player ||
                player.position !== slot.category || assignedPlayerIds.includes(playerId)) {
                return false;
            }
            assignedPlayerIds.push(playerId);
            return true;
        });
    }

    function isLineupComplete(formation, assignments, players) {
        const slots = getFormationSlots(formation);
        return slots.length === 11 &&
            assignments && Object.keys(assignments).length === 11 &&
            validateLineupAssignments(formation, assignments, players) &&
            slots.every(slot => Boolean(assignments[slot.id]));
    }

    function getPlayerStatisticValue(player, statisticName) {
        const value = player[statisticName];
        return Number.isInteger(value) && value >= 0 && value <= 9999 ? value : 0;
    }

    function sortGoalscorers(players) {
        return players.slice().sort((firstPlayer, secondPlayer) => {
            return getPlayerStatisticValue(secondPlayer, "goals") - getPlayerStatisticValue(firstPlayer, "goals") ||
                firstPlayer.name.localeCompare(secondPlayer.name);
        });
    }

    return {
        formations: formations,
        getTodayString: getTodayString,
        isValidMatchDate: isValidMatchDate,
        validatePlayerInput: validatePlayerInput,
        validatePlayerStatistics: validatePlayerStatistics,
        validateStoredPlayer: validateStoredPlayer,
        validateMatch: validateMatch,
        isValidStoredMatch: isValidStoredMatch,
        updateMatch: updateMatch,
        deleteMatch: deleteMatch,
        getMatchResult: getMatchResult,
        calculateTeamStatistics: calculateTeamStatistics,
        getFormationSlots: getFormationSlots,
        validateLineupAssignments: validateLineupAssignments,
        isLineupComplete: isLineupComplete,
        getPlayerStatisticValue: getPlayerStatisticValue,
        sortGoalscorers: sortGoalscorers
    };
});