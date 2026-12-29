
const businessLogic = globalThis.TouchlineBusinessLogic;
let browserStorage;
try {
    browserStorage = globalThis.localStorage;
} catch (error) {
    browserStorage = null;
}
const storage = globalThis.TouchlineStorage.createService(browserStorage);
const loadedStorage = storage.initialize();
let players = loadedStorage.players;
let matches = loadedStorage.matches;
let matchStorageError = Boolean(loadedStorage.errors.matches);
let playerStorageError = Boolean(loadedStorage.errors.players);
let playerStorageMessage = loadedStorage.errors.players || "";

const playerForm = document.getElementById("player-form");
const playerList = document.getElementById("player-list");
const playerStorageMessageElement = document.getElementById("player-storage-message");
const storageMessage = document.getElementById("storage-message");
const matchForm = document.getElementById("match-form");
const matchList = document.getElementById("match-list");
const matchMessage = document.getElementById("match-message");
const matchSubmitButton = document.getElementById("match-submit-button");
const cancelMatchEditButton = document.getElementById("cancel-match-edit");
const formationSelect = document.getElementById("formation-select");
const footballPitch = document.getElementById("football-pitch");
const lineupStatus = document.getElementById("lineup-status");
const lineupMessage = document.getElementById("lineup-message");
const playerStatList = document.getElementById("player-stat-list");
const topGoalscorersList = document.getElementById("top-goalscorers-list");
const playerStatsMessage = document.getElementById("player-stats-message");

const playerStatisticFields = [
    { key: "appearances", label: "Appearances" },
    { key: "goals", label: "Goals" },
    { key: "assists", label: "Assists" },
    { key: "yellowCards", label: "Yellow Cards" },
    { key: "redCards", label: "Red Cards" }
];

let editingPlayerStatisticsId = null;
let editingMatchId = null;

const formations = businessLogic.formations;

let lineup = loadedStorage.lineup;
let lineupStorageError = Boolean(loadedStorage.errors.lineup);

storageMessage.textContent = loadedStorage.initializationError || "";
playerStorageMessageElement.textContent = playerStorageMessage;
playerForm.querySelectorAll("input, select, button").forEach(control => {
    control.disabled = playerStorageError;
});

function saveLineup(updatedLineup) {
    try {
        const saveResult = storage.saveLineup(updatedLineup);
        if (!saveResult.ok) {
            lineupMessage.textContent = saveResult.error;
            return false;
        }
        lineup = updatedLineup;
        lineupMessage.textContent = "Lineup saved.";
        return true;
    } catch (error) {
        lineupMessage.textContent = "The lineup could not be saved. Check your browser storage and try again.";
        return false;
    }
}

function savePlayerData(updatedPlayers) {
    if (playerStorageError) {
        return false;
    }

    const result = storage.savePlayers(updatedPlayers);
    if (!result.ok) {
        playerStorageMessage = result.error;
        playerStorageMessageElement.textContent = result.error;
        return false;
    }

    players = updatedPlayers;
    playerStorageMessage = "";
    playerStorageMessageElement.textContent = "";
    return true;
}

function isLineupValid() {
    return businessLogic.isLineupComplete(lineup.formation, lineup.assignments, players);
}

function renderLineup(keepMessage = false) {
    footballPitch.textContent = "";
    formationSelect.value = lineup.formation;
    formationSelect.disabled = lineupStorageError;

    if (lineupStorageError) {
        lineupStatus.textContent = "Lineup unavailable.";
        lineupMessage.textContent = "Saved lineup data could not be read. It has not been changed.";
        return;
    }

    if (!keepMessage) {
        lineupMessage.textContent = "";
    }
    const slots = businessLogic.getFormationSlots(lineup.formation);
    const assignedCount = Object.keys(lineup.assignments).length;
    lineupStatus.textContent = isLineupValid()
        ? `Valid lineup: ${assignedCount} of 11 positions filled.`
        : `Incomplete lineup: ${assignedCount} of 11 positions filled.`;

    formations[lineup.formation].forEach(line => {
        const pitchLine = document.createElement("div");
        pitchLine.className = "pitch-line";
        pitchLine.setAttribute("role", "group");
        pitchLine.setAttribute("aria-label", line.label);

        line.slots.forEach((slotId, index) => {
            const slot = slots.find(currentSlot => currentSlot.id === slotId);
            const playerId = lineup.assignments[slotId] || "";
            const selectedPlayer = players.find(player => player.id === playerId);
            const slotElement = document.createElement("div");
            slotElement.className = "pitch-slot";

            const positionLabel = document.createElement("span");
            positionLabel.className = "pitch-position-label";
            positionLabel.textContent = `${line.label} ${index + 1}`;

            const shirtNumber = document.createElement("span");
            shirtNumber.className = "pitch-shirt-number";
            shirtNumber.textContent = selectedPlayer ? `#${selectedPlayer.number}` : "#--";

            const playerName = document.createElement("span");
            playerName.className = "pitch-player-name";
            playerName.textContent = selectedPlayer ? selectedPlayer.name : "Empty";

            const playerSelect = document.createElement("select");
            playerSelect.className = "lineup-player-select";
            playerSelect.dataset.slotId = slotId;
            playerSelect.setAttribute("aria-label", `${positionLabel.textContent} player`);
            playerSelect.disabled = lineupStorageError;

            const emptyOption = document.createElement("option");
            emptyOption.value = "";
            emptyOption.textContent = "Select player";
            playerSelect.appendChild(emptyOption);

            players.filter(player => player.position === slot.category &&
                (player.id === playerId || !Object.values(lineup.assignments).includes(player.id)))
                .forEach(player => {
                    const option = document.createElement("option");
                    option.value = player.id;
                    option.textContent = `#${player.number} ${player.name}`;
                    playerSelect.appendChild(option);
                });
            playerSelect.value = playerId;
            playerSelect.addEventListener("change", function() {
                const nextAssignments = { ...lineup.assignments };
                if (playerSelect.value) {
                    nextAssignments[slotId] = playerSelect.value;
                } else {
                    delete nextAssignments[slotId];
                }

                if (saveLineup({ formation: lineup.formation, assignments: nextAssignments })) {
                    renderLineup();
                    lineupMessage.textContent = "Lineup saved.";
                } else {
                    renderLineup(true);
                }
            });

            slotElement.appendChild(positionLabel);
            slotElement.appendChild(shirtNumber);
            slotElement.appendChild(playerName);
            slotElement.appendChild(playerSelect);
            pitchLine.appendChild(slotElement);
        });

        footballPitch.appendChild(pitchLine);
    });
}

function removePlayerFromLineup(playerId) {
    if (lineupStorageError) {
        return true;
    }

    const nextAssignments = { ...lineup.assignments };
    Object.keys(nextAssignments).forEach(slotId => {
        if (nextAssignments[slotId] === playerId) {
            delete nextAssignments[slotId];
        }
    });

    if (Object.keys(nextAssignments).length === Object.keys(lineup.assignments).length) {
        return true;
    }

    return saveLineup({ formation: lineup.formation, assignments: nextAssignments });
}

formationSelect.addEventListener("change", function() {
    const newFormation = formationSelect.value;
    const oldSlots = businessLogic.getFormationSlots(lineup.formation);
    const newSlots = businessLogic.getFormationSlots(newFormation);
    const assignedByCategory = { GK: [], DEF: [], MID: [], FWD: [] };

    oldSlots.forEach(slot => {
        const playerId = lineup.assignments[slot.id];
        if (playerId && players.some(player => player.id === playerId && player.position === slot.category)) {
            assignedByCategory[slot.category].push(playerId);
        }
    });

    const nextAssignments = {};
    const categoryIndexes = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
    newSlots.forEach(slot => {
        const playerId = assignedByCategory[slot.category][categoryIndexes[slot.category]];
        categoryIndexes[slot.category] += 1;
        if (playerId) {
            nextAssignments[slot.id] = playerId;
        }
    });

    if (saveLineup({ formation: newFormation, assignments: nextAssignments })) {
        renderLineup();
        lineupMessage.textContent = "Formation and lineup saved.";
    } else {
        formationSelect.value = lineup.formation;
    }
});

function updateDashboard() {
    document.getElementById("player-count").textContent = players.length;

    if (matchStorageError) {
        ["matches-played", "wins", "draws", "losses", "goals-scored", "goals-conceded", "league-points", "win-percentage"].forEach(id => {
            document.getElementById(id).textContent = "Unavailable";
        });
        return;
    }

    const statistics = businessLogic.calculateTeamStatistics(matches);
    document.getElementById("matches-played").textContent = statistics.matchesPlayed;
    document.getElementById("wins").textContent = statistics.wins;
    document.getElementById("draws").textContent = statistics.draws;
    document.getElementById("losses").textContent = statistics.losses;
    document.getElementById("goals-scored").textContent = statistics.goalsScored;
    document.getElementById("goals-conceded").textContent = statistics.goalsConceded;
    document.getElementById("league-points").textContent = statistics.leaguePoints;
    document.getElementById("win-percentage").textContent = `${statistics.winPercentage.toFixed(1)}%`;
}

function displayMatches() {
    matchList.textContent = "";

    if (matchStorageError) {
        matchMessage.textContent = "Saved match data could not be read. Match management is unavailable; your stored data has not been changed.";
        matchForm.querySelector("button[type='submit']").disabled = true;
        const message = document.createElement("p");
        message.textContent = "Matches cannot be displayed until the saved data is corrected.";
        matchList.appendChild(message);
        return;
    }

    matchMessage.textContent = "";
    const orderedMatches = matches.slice().sort((firstMatch, secondMatch) => {
        return secondMatch.date.localeCompare(firstMatch.date) || secondMatch.createdAt.localeCompare(firstMatch.createdAt);
    });

    if (orderedMatches.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No matches added yet.";
        matchList.appendChild(message);
        return;
    }

    orderedMatches.forEach(match => {
        const card = document.createElement("article");
        card.className = "match-card";

        const opponent = document.createElement("h3");
        opponent.textContent = match.opponent;

        const date = document.createElement("p");
        date.textContent = match.date;

        const score = document.createElement("p");
        score.textContent = `Touchline FC ${match.scored} - ${match.conceded} ${match.opponent}`;

        const result = document.createElement("p");
        result.className = "match-result";
        result.textContent = businessLogic.getMatchResult(match.scored, match.conceded);

        card.appendChild(opponent);
        card.appendChild(date);
        card.appendChild(score);
        card.appendChild(result);

        const actions = document.createElement("div");
        actions.className = "match-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = "Edit Match";
        editButton.addEventListener("click", function() {
            editingMatchId = match.id;
            document.getElementById("opponent-name").value = match.opponent;
            document.getElementById("match-date").value = match.date;
            document.getElementById("goals-scored-input").value = match.scored;
            document.getElementById("goals-conceded-input").value = match.conceded;
            matchSubmitButton.textContent = "Save Match";
            cancelMatchEditButton.hidden = false;
            matchMessage.textContent = "Editing match. Update its details and save, or cancel to keep the current result.";
            document.getElementById("opponent-name").focus();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete Match";
        deleteButton.addEventListener("click", function() {
            if (!window.confirm(`Delete the match against ${match.opponent}?`)) {
                return;
            }

            const updatedMatches = businessLogic.deleteMatch(matches, match.id);
            if (updatedMatches.length === matches.length) {
                matchMessage.textContent = "That match could not be found. Refresh the page and try again.";
                return;
            }

            const saveResult = storage.saveMatches(updatedMatches);
            if (!saveResult.ok) {
                matchMessage.textContent = saveResult.error;
                return;
            }

            matches = updatedMatches;
            if (editingMatchId === match.id) {
                cancelMatchEdit();
            }
            displayMatches();
            updateDashboard();
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        card.appendChild(actions);
        matchList.appendChild(card);
    });
}

function displayPlayers() {
    playerList.textContent = "";

    if (playerStorageError) {
        const message = document.createElement("p");
        message.textContent = "Player data is unavailable because the saved data could not be read.";
        playerList.appendChild(message);
        return;
    }

    if (players.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No players added yet.";
        playerList.appendChild(message);
        return;
    }

    players.forEach(player => {
        const card = document.createElement("div");
        card.className = "player-card";

        const name = document.createElement("h3");
        name.textContent = player.name;

        const details = document.createElement("p");
        details.textContent = `#${player.number} | ${player.position}`;

        card.appendChild(name);
        card.appendChild(details);
        const editButton = document.createElement("button");
editButton.textContent = "Edit Player";
editButton.className = "edit-button";

editButton.addEventListener("click", function() {
    const newName = prompt("Enter new player name:", player.name);
    if (newName === null) {
        return;
    }

    const newNumberInput = prompt("Enter new shirt number:", player.number);
    if (newNumberInput === null) {
        return;
    }

    const newNumber = Number(newNumberInput);
    const newPosition = prompt("Enter new position:", player.position);
    if (newPosition === null) {
        return;
    }

    if (!businessLogic.validatePlayerInput(newName, newNumber, players, player.id)) {
        alert("Invalid player information.");
        return;
    }

    if (players.some(p => p.id !== player.id && p.number === newNumber)) {
        alert("This shirt number is already taken.");
        return;
    }

    if (!["GK", "DEF", "MID", "FWD"].includes(newPosition)) {
        alert("Choose GK, DEF, MID or FWD as the player's position.");
        return;
    }

    const updatedPlayers = players.map(currentPlayer => currentPlayer.id === player.id
        ? { ...currentPlayer, name: newName.trim(), number: newNumber, position: newPosition }
        : currentPlayer);
    if (!savePlayerData(updatedPlayers)) {
        return;
    }
    if (newPosition !== player.position && !removePlayerFromLineup(player.id)) {
        alert("The player was updated, but the saved lineup could not be changed.");
    }

    displayPlayers();
    updateDashboard();
    renderLineup();
    displayIndividualPlayerStatistics();
});

card.appendChild(editButton);

const deleteButton = document.createElement("button");
deleteButton.textContent = "Remove Player";
deleteButton.className = "delete-button";

deleteButton.addEventListener("click", function() {
    const updatedPlayers = players.filter(currentPlayer => currentPlayer.id !== player.id);
    if (!savePlayerData(updatedPlayers)) {
        return;
    }
    if (!removePlayerFromLineup(player.id)) {
        alert("The player was removed, but the saved lineup could not be changed.");
    }

    displayPlayers();
    updateDashboard();
    renderLineup();
    displayIndividualPlayerStatistics();
});

card.appendChild(deleteButton);
playerList.appendChild(card);
    });
}

function getPlayerStatisticValue(player, statisticName) {
    return businessLogic.getPlayerStatisticValue(player, statisticName);
}

function displayIndividualPlayerStatistics() {
    topGoalscorersList.textContent = "";
    playerStatList.textContent = "";

    if (playerStorageError) {
        const rankingMessage = document.createElement("li");
        rankingMessage.textContent = "Player statistics are unavailable because the saved player data could not be read.";
        topGoalscorersList.appendChild(rankingMessage);
        return;
    }

    if (players.length === 0) {
        const rankingMessage = document.createElement("li");
        rankingMessage.textContent = "No players in the squad yet.";
        topGoalscorersList.appendChild(rankingMessage);

        const listMessage = document.createElement("p");
        listMessage.textContent = "No players in the squad yet.";
        playerStatList.appendChild(listMessage);
        return;
    }

    const rankedPlayers = businessLogic.sortGoalscorers(players);

    rankedPlayers.forEach(player => {
        const rankingItem = document.createElement("li");
        const row = document.createElement("div");
        row.className = "goalscorer-row";

        const name = document.createElement("span");
        name.className = "goalscorer-name";
        name.textContent = `#${player.number} ${player.name}`;

        const goals = document.createElement("span");
        goals.className = "goalscorer-total";
        goals.textContent = `${getPlayerStatisticValue(player, "goals")} goals`;

        row.appendChild(name);
        row.appendChild(goals);
        rankingItem.appendChild(row);
        topGoalscorersList.appendChild(rankingItem);
    });

    players.forEach(player => {
        const card = document.createElement("article");
        card.className = "player-stat-card";

        const heading = document.createElement("h3");
        heading.textContent = player.name;

        const details = document.createElement("p");
        details.className = "player-stat-details";
        details.textContent = `#${player.number} | ${player.position}`;

        card.appendChild(heading);
        card.appendChild(details);

        if (editingPlayerStatisticsId === player.id) {
            const form = document.createElement("form");
            form.className = "player-stat-form";
            form.noValidate = true;

            playerStatisticFields.forEach(field => {
                const label = document.createElement("label");
                label.htmlFor = `player-${player.id}-${field.key}`;
                label.textContent = field.label;

                const input = document.createElement("input");
                input.id = label.htmlFor;
                input.name = field.key;
                input.type = "number";
                input.min = "0";
                input.max = "9999";
                input.step = "1";
                input.required = true;
                input.value = getPlayerStatisticValue(player, field.key);

                label.appendChild(input);
                form.appendChild(label);
            });

            const actions = document.createElement("div");
            actions.className = "stats-form-actions";

            const saveButton = document.createElement("button");
            saveButton.type = "submit";
            saveButton.className = "stats-save-button";
            saveButton.textContent = "Save Statistics";
            saveButton.disabled = playerStorageError;

            const cancelButton = document.createElement("button");
            cancelButton.type = "button";
            cancelButton.className = "stats-cancel-button";
            cancelButton.textContent = "Cancel";
            cancelButton.addEventListener("click", function() {
                editingPlayerStatisticsId = null;
                playerStatsMessage.textContent = "";
                displayIndividualPlayerStatistics();
            });

            actions.appendChild(saveButton);
            actions.appendChild(cancelButton);
            form.appendChild(actions);

            form.addEventListener("submit", function(event) {
                event.preventDefault();

                const updatedStatistics = {};
                for (const field of playerStatisticFields) {
                    const input = form.elements.namedItem(field.key);
                    updatedStatistics[field.key] = input.value.trim() === "" ? NaN : Number(input.value);
                }

                if (!businessLogic.validatePlayerStatistics(updatedStatistics)) {
                    playerStatsMessage.textContent = "Each statistic must be a whole number from 0 to 9999.";
                    return;
                }

                const updatedPlayers = players.map(currentPlayer => currentPlayer.id === player.id
                    ? { ...currentPlayer, ...updatedStatistics }
                    : currentPlayer);

                const saveResult = storage.savePlayers(updatedPlayers);
                if (!saveResult.ok) {
                    playerStatsMessage.textContent = saveResult.error;
                    return;
                }

                players = updatedPlayers;
                editingPlayerStatisticsId = null;
                playerStatsMessage.textContent = `Statistics saved for ${player.name}.`;
                displayIndividualPlayerStatistics();
            });

            card.appendChild(form);
        } else {
            const values = document.createElement("div");
            values.className = "player-stat-values";

            playerStatisticFields.forEach(field => {
                const value = document.createElement("div");
                value.className = "player-stat-value";

                const label = document.createElement("span");
                label.textContent = field.label;

                const total = document.createElement("strong");
                total.textContent = getPlayerStatisticValue(player, field.key);

                value.appendChild(label);
                value.appendChild(total);
                values.appendChild(value);
            });

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "stats-edit-button";
            editButton.textContent = "Edit Statistics";
            editButton.disabled = playerStorageError;
            editButton.addEventListener("click", function() {
                editingPlayerStatisticsId = player.id;
                playerStatsMessage.textContent = "";
                displayIndividualPlayerStatistics();
            });

            card.appendChild(values);
            card.appendChild(editButton);
        }

        playerStatList.appendChild(card);
    });
}

playerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("player-name").value.trim();
    const number = Number(document.getElementById("player-number").value);
    const position = document.getElementById("player-position").value;

    if (!businessLogic.validatePlayerInput(name, number, players)) {
        alert("Please enter a valid player name and a unique shirt number from 1 to 99.");
        return;
    }

    const player = {
        id: crypto.randomUUID(),
        name: name,
        number: number,
        position: position,
        appearances: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0
    };

    if (!savePlayerData([...players, player])) {
        return;
    }

    displayPlayers();
    updateDashboard();
    renderLineup();
    displayIndividualPlayerStatistics();

    playerForm.reset();
});

function cancelMatchEdit() {
    editingMatchId = null;
    matchForm.reset();
    matchSubmitButton.textContent = "Add Match";
    cancelMatchEditButton.hidden = true;
    matchMessage.textContent = "";
}

cancelMatchEditButton.addEventListener("click", cancelMatchEdit);

matchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const opponent = document.getElementById("opponent-name").value.trim();
    const date = document.getElementById("match-date").value;
    const scoredValue = document.getElementById("goals-scored-input").value;
    const concededValue = document.getElementById("goals-conceded-input").value;
    const scored = Number(scoredValue);
    const conceded = Number(concededValue);

    if (!businessLogic.validateMatch({ opponent: opponent, date: date, scored: scored, conceded: conceded }) ||
        scoredValue.trim() === "" || concededValue.trim() === "") {
        matchMessage.textContent = "Enter an opponent, a valid date that is not in the future, and whole-number scores from 0 to 9999.";
        return;
    }

    const updatedMatches = editingMatchId
        ? businessLogic.updateMatch(matches, editingMatchId, {
            opponent: opponent,
            date: date,
            scored: scored,
            conceded: conceded
        })
        : [...matches, {
            id: crypto.randomUUID(),
            opponent: opponent,
            date: date,
            scored: scored,
            conceded: conceded,
            createdAt: new Date().toISOString()
        }];

    if (editingMatchId && !matches.some(match => match.id === editingMatchId)) {
        matchMessage.textContent = "That match could not be found. Refresh the page and try again.";
        return;
    }

    const saveResult = storage.saveMatches(updatedMatches);
    if (!saveResult.ok) {
        matchMessage.textContent = saveResult.error;
        return;
    }

    matches = updatedMatches;
    cancelMatchEdit();
    displayMatches();
    updateDashboard();
});

updateDashboard();
displayPlayers();
displayIndividualPlayerStatistics();
displayMatches();
renderLineup();

