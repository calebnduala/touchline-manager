
let players = JSON.parse(localStorage.getItem("players")) || [];

function isValidMatchDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
        return false;
    }

    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    return date <= todayString;
}

function isValidStoredMatch(match) {
    return match &&
        typeof match.id === "string" &&
        typeof match.opponent === "string" &&
        match.opponent.trim().length > 0 &&
        match.opponent.length <= 40 &&
        isValidMatchDate(match.date) &&
        Number.isInteger(match.scored) &&
        match.scored >= 0 &&
        match.scored <= 9999 &&
        Number.isInteger(match.conceded) &&
        match.conceded >= 0 &&
        match.conceded <= 9999 &&
        typeof match.createdAt === "string" &&
        !Number.isNaN(Date.parse(match.createdAt));
}

let matches = [];
let matchStorageError = false;

try {
    const savedMatches = localStorage.getItem("matches");
    if (savedMatches !== null) {
        const parsedMatches = JSON.parse(savedMatches);
        if (!Array.isArray(parsedMatches) || !parsedMatches.every(isValidStoredMatch)) {
            throw new Error("Saved match data is invalid.");
        }
        matches = parsedMatches;
    }
} catch (error) {
    matchStorageError = true;
}

const playerForm = document.getElementById("player-form");
const playerList = document.getElementById("player-list");
const matchForm = document.getElementById("match-form");
const matchList = document.getElementById("match-list");
const matchMessage = document.getElementById("match-message");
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

function getFormationSlots(formation) {
    return formations[formation].flatMap(line => line.slots.map((id, index) => ({
        id: id,
        category: line.category,
        label: `${line.label} ${index + 1}`
    })));
}

function isValidStoredLineup(savedLineup) {
    if (!savedLineup || !formations[savedLineup.formation] ||
        !savedLineup.assignments || typeof savedLineup.assignments !== "object" ||
        Array.isArray(savedLineup.assignments)) {
        return false;
    }

    const slots = getFormationSlots(savedLineup.formation);
    const assignedPlayerIds = [];

    return Object.entries(savedLineup.assignments).every(([slotId, playerId]) => {
        const slot = slots.find(currentSlot => currentSlot.id === slotId);
        const player = players.find(currentPlayer => currentPlayer.id === playerId);
        if (!slot || typeof playerId !== "string" || !player || player.position !== slot.category || assignedPlayerIds.includes(playerId)) {
            return false;
        }
        assignedPlayerIds.push(playerId);
        return true;
    });
}

let lineup = { formation: "4-3-3", assignments: {} };
let lineupStorageError = false;

try {
    const savedLineup = localStorage.getItem("lineup");
    if (savedLineup !== null) {
        const parsedLineup = JSON.parse(savedLineup);
        if (!isValidStoredLineup(parsedLineup)) {
            throw new Error("Saved lineup data is invalid.");
        }
        lineup = parsedLineup;
    }
} catch (error) {
    lineupStorageError = true;
}

function saveLineup(updatedLineup) {
    try {
        localStorage.setItem("lineup", JSON.stringify(updatedLineup));
        lineup = updatedLineup;
        lineupMessage.textContent = "Lineup saved.";
        return true;
    } catch (error) {
        lineupMessage.textContent = "The lineup could not be saved. Check your browser storage and try again.";
        return false;
    }
}

function isLineupValid() {
    const slots = getFormationSlots(lineup.formation);
    const assignedPlayerIds = Object.values(lineup.assignments);

    return slots.length === 11 &&
        assignedPlayerIds.length === 11 &&
        new Set(assignedPlayerIds).size === 11 &&
        slots.every(slot => {
            const player = players.find(currentPlayer => currentPlayer.id === lineup.assignments[slot.id]);
            return player && player.position === slot.category;
        }) &&
        slots.filter(slot => slot.category === "GK" && lineup.assignments[slot.id]).length === 1;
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
    const slots = getFormationSlots(lineup.formation);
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
    const oldSlots = getFormationSlots(lineup.formation);
    const newSlots = getFormationSlots(newFormation);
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

    document.getElementById("matches-played").textContent = matches.length;

    const wins = matches.filter(match => match.scored > match.conceded).length;
    document.getElementById("wins").textContent = wins;

    const draws = matches.filter(match => match.scored === match.conceded).length;
    document.getElementById("draws").textContent = draws;

    const losses = matches.filter(match => match.scored < match.conceded).length;
    document.getElementById("losses").textContent = losses;

    const goalsScored = matches.reduce((total, match) => {
        return total + match.scored;
    }, 0);

    document.getElementById("goals-scored").textContent = goalsScored;

    const goalsConceded = matches.reduce((total, match) => total + match.conceded, 0);
    document.getElementById("goals-conceded").textContent = goalsConceded;

    document.getElementById("league-points").textContent = wins * 3 + draws;
    const winPercentage = matches.length === 0 ? 0 : (wins / matches.length) * 100;
    document.getElementById("win-percentage").textContent = `${winPercentage.toFixed(1)}%`;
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
        result.textContent = match.scored > match.conceded ? "Win" : match.scored === match.conceded ? "Draw" : "Loss";

        card.appendChild(opponent);
        card.appendChild(date);
        card.appendChild(score);
        card.appendChild(result);
        matchList.appendChild(card);
    });
}

function displayPlayers() {
    playerList.textContent = "";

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
    const newNumber = Number(prompt("Enter new shirt number:", player.number));
    const newPosition = prompt("Enter new position:", player.position);

    if (!newName || !newName.trim() || !Number.isInteger(newNumber) || newNumber < 1 || newNumber > 99) {
        alert("Invalid player information.");
        return;
    }

    if (players.some(p => p.id !== player.id && p.number === newNumber)) {
        alert("This shirt number is already taken.");
        return;
    }

    if (newPosition !== player.position && !removePlayerFromLineup(player.id)) {
        alert("The player's position was not changed because the saved lineup could not be updated.");
        return;
    }

    player.name = newName.trim();
    player.number = newNumber;
    player.position = newPosition;

    localStorage.setItem("players", JSON.stringify(players));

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
    if (!removePlayerFromLineup(player.id)) {
        alert("The player was not removed because the saved lineup could not be updated.");
        return;
    }

    players = players.filter(p => p.id !== player.id);

    localStorage.setItem("players", JSON.stringify(players));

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
    const value = player[statisticName];
    return Number.isInteger(value) && value >= 0 && value <= 9999 ? value : 0;
}

function displayIndividualPlayerStatistics() {
    topGoalscorersList.textContent = "";
    playerStatList.textContent = "";

    if (players.length === 0) {
        const rankingMessage = document.createElement("li");
        rankingMessage.textContent = "No players in the squad yet.";
        topGoalscorersList.appendChild(rankingMessage);

        const listMessage = document.createElement("p");
        listMessage.textContent = "No players in the squad yet.";
        playerStatList.appendChild(listMessage);
        return;
    }

    const rankedPlayers = players.slice().sort((firstPlayer, secondPlayer) => {
        return getPlayerStatisticValue(secondPlayer, "goals") - getPlayerStatisticValue(firstPlayer, "goals") ||
            firstPlayer.name.localeCompare(secondPlayer.name);
    });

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
                    const value = Number(input.value);
                    if (input.value.trim() === "" || !Number.isInteger(value) || value < 0 || value > 9999) {
                        playerStatsMessage.textContent = `${field.label} must be a whole number from 0 to 9999.`;
                        return;
                    }
                    updatedStatistics[field.key] = value;
                }

                const updatedPlayers = players.map(currentPlayer => currentPlayer.id === player.id
                    ? { ...currentPlayer, ...updatedStatistics }
                    : currentPlayer);

                try {
                    localStorage.setItem("players", JSON.stringify(updatedPlayers));
                } catch (error) {
                    playerStatsMessage.textContent = "Statistics could not be saved. Check your browser storage and try again.";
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

    if (!name || number < 1 || number > 99 || !Number.isInteger(number)) {
        alert("Please enter valid player information.");
        return;
    }

    if (players.some(player => player.number === number)) {
        alert("This shirt number is already taken.");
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

    players.push(player);
    localStorage.setItem("players", JSON.stringify(players));

    displayPlayers();
    updateDashboard();
    renderLineup();
    displayIndividualPlayerStatistics();

    playerForm.reset();
});

matchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const opponent = document.getElementById("opponent-name").value.trim();
    const date = document.getElementById("match-date").value;
    const scoredValue = document.getElementById("goals-scored-input").value;
    const concededValue = document.getElementById("goals-conceded-input").value;
    const scored = Number(scoredValue);
    const conceded = Number(concededValue);

    if (!opponent || opponent.length > 40 || !isValidMatchDate(date) ||
        scoredValue.trim() === "" || !Number.isInteger(scored) || scored < 0 || scored > 9999 ||
        concededValue.trim() === "" || !Number.isInteger(conceded) || conceded < 0 || conceded > 9999) {
        matchMessage.textContent = "Enter an opponent, a valid date that is not in the future, and whole-number scores from 0 to 9999.";
        return;
    }

    const newMatch = {
        id: crypto.randomUUID(),
        opponent: opponent,
        date: date,
        scored: scored,
        conceded: conceded,
        createdAt: new Date().toISOString()
    };
    const updatedMatches = [...matches, newMatch];

    try {
        localStorage.setItem("matches", JSON.stringify(updatedMatches));
    } catch (error) {
        matchMessage.textContent = "The match could not be saved. Check your browser storage and try again.";
        return;
    }

    matches = updatedMatches;
    matchForm.reset();
    displayMatches();
    updateDashboard();
});

updateDashboard();
displayPlayers();
displayIndividualPlayerStatistics();
displayMatches();
renderLineup();

