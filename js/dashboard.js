
import { getStates } from "./states.js";

import {
    getActivePlayer,
    recordStateDiscovery
} from "./storage.js";


// =====================================
// PAGE ELEMENTS
// =====================================

const playerName = document.getElementById("player-name");
const playerAvatar = document.getElementById("player-avatar");
const totalPoints = document.getElementById("total-points");
const stateCount = document.getElementById("state-count");
const recentDiscoveries = document.getElementById("recent-discoveries");

const progressText = document.getElementById("progress-text");
const progressRing = document.getElementById("progress-ring");

const foundPlateButton = document.getElementById("found-plate-button");
const progressActionBar = document.getElementById("progress-action-bar");
const discoveryPanel = document.getElementById("discovery-panel");
const discoveryActionBar = document.getElementById("discovery-action-bar");

const plateGrid = document.getElementById("plate-grid");

const addStateButton = document.getElementById("add-state-button");
const cancelButton = document.getElementById("close-discovery-button");

const discoveryMessage = document.getElementById("discovery-message");


// =====================================
// APPLICATION DATA
// =====================================

let states = [];

let activePlayer = getActivePlayer();

let selectedStateCode = "";


// =====================================
// INITIALIZE DASHBOARD
// =====================================

async function initializeDashboard() {

    // Make sure a player is selected
    if (!activePlayer) {

        window.location.href = "./players.html";

        return;

    }

    renderPlayerAvatar(activePlayer.name);

    // Retrieve state information from JSON
    states = await getStates();

    if (!states.length) {

        plateGrid.textContent =
            "Unable to load state information. Please check states.json.";

        return;

    }

    renderDashboard();

    renderPlateGrid();

    if (window.location.hash === "#discovery-panel") {
        setDiscoveryPanelOpen(true);
        requestAnimationFrame(() => discoveryPanel.scrollIntoView({ behavior: "smooth", block: "start" }));
    }

}


// =====================================
// RENDER PLAYER DASHBOARD
// =====================================

function renderDashboard() {

    activePlayer = getActivePlayer();

    if (!activePlayer) {
        window.location.href = "./players.html";
        return;
    }

    const discoveredCount = states.filter(state => !state.isBonus && isCollected(state.abbreviation)).length;

    const percentage = Math.min(
        100,
        (discoveredCount / 50) * 100
    );

    playerName.textContent = activePlayer.name;

    renderPlayerAvatar(activePlayer.name);

    totalPoints.textContent =
        (Number(activePlayer.totalPoints) || 0).toLocaleString();

    stateCount.textContent = `${discoveredCount} / 50`;

    progressText.textContent = `${percentage.toFixed(0)}%`;

   progressRing.style.setProperty("--progress", `${percentage * 3.6}deg`);

    renderRecentDiscoveries();

}

function renderPlayerAvatar(name) {
    const initials = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(part => Array.from(part)[0])
        .join("")
        .toUpperCase();

    playerAvatar.textContent = initials;
    playerAvatar.setAttribute("aria-label", `Switch player (${name})`);
}

function renderRecentDiscoveries() {
    recentDiscoveries.innerHTML = "";

    const sightings = Array.isArray(activePlayer.sightings) && activePlayer.sightings.length
        ? activePlayer.sightings
        : (activePlayer.discoveredStates || []).map(state => ({ state }));

    const recentSightings = [...sightings]
        .reverse()
        .filter(sighting => states.some(
            state => state.abbreviation === String(sighting.state).toUpperCase()
        ))
        .slice(0, 3);

    if (!recentSightings.length) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "Your latest plate discoveries will appear here.";
        recentDiscoveries.appendChild(message);
        return;
    }

    recentSightings.forEach(sighting => {
        const state = states.find(
            item => item.abbreviation === String(sighting.state).toUpperCase()
        );

        const card = document.createElement("a");
        card.className = "recent-item";
        card.href = `./state.html?state=${encodeURIComponent(state.abbreviation)}`;

        const image = document.createElement("img");
        image.src = state.plateImage;
        image.alt = `${state.name} license plate`;

        const details = document.createElement("span");
        const name = document.createElement("strong");
        name.textContent = state.name;

        const foundDate = document.createElement("small");
        const date = sighting.date ? new Date(sighting.date) : null;
        foundDate.textContent = date && !Number.isNaN(date.getTime())
            ? `Found ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
            : "Recently found";

        details.append(name, foundDate);

        const arrow = document.createElement("span");
        arrow.className = "recent-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "›";

        card.append(image, details, arrow);
        recentDiscoveries.appendChild(card);
    });
}


// =====================================
// CHECK STATE DISCOVERY
// =====================================

function isCollected(stateCode) {

    const discoveredStates = activePlayer?.discoveredStates || [];

    return discoveredStates.some(
        code => code.toUpperCase() === stateCode.toUpperCase()
    );

}


// =====================================
// RENDER DROPDOWN
// =====================================

function renderStateOptions() {

    stateSelect.innerHTML = "";

    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = "Choose a state...";

    stateSelect.appendChild(defaultOption);

    states.forEach(state => {

        const option = document.createElement("option");

        option.value = state.abbreviation;

        option.textContent = isCollected(state.abbreviation)
            ? `${state.name} - Already Collected`
            : state.name;

        option.disabled = isCollected(state.abbreviation);

        stateSelect.appendChild(option);

    });

}


// =====================================
// RENDER LICENSE PLATE OPTIONS
// =====================================

function renderPlateGrid() {

    plateGrid.innerHTML = "";

    states.forEach(state => {

        const collected = isCollected(state.abbreviation);

        const plateCard = document.createElement("button");

        plateCard.type = "button";

        plateCard.className = "plate-option";

        const selected = selectedStateCode === state.abbreviation;
        plateCard.setAttribute("aria-pressed", String(selected));

        if (collected) {
            plateCard.classList.add("collected");
        }

        if (selected) {
            plateCard.classList.add("active");
        }

        plateCard.disabled = collected;

        const plateImage = document.createElement("img");

        plateImage.src = state.plateImage || "";
        plateImage.alt = `${state.name} license plate`;

        const stateName = document.createElement("span");
        stateName.textContent = state.name;

        const selectionMarker = document.createElement("span");
        selectionMarker.className = "plate-option-marker";
        selectionMarker.setAttribute("aria-hidden", "true");
        selectionMarker.textContent = "✓";

        plateCard.append(
            plateImage,
            stateName,
            selectionMarker
        );

        plateCard.addEventListener("click", () => {

            if (collected) {
                return;
            }

            selectState(state.abbreviation);

        });

        plateGrid.appendChild(plateCard);

    });

}


// =====================================
// SELECT A LICENSE PLATE
// =====================================

function selectState(stateAbbreviation) {

    selectedStateCode = stateAbbreviation;

    addStateButton.disabled = false;

    discoveryMessage.textContent = "";

    renderPlateGrid();

}

function setDiscoveryPanelOpen(isOpen) {
    discoveryPanel.hidden = !isOpen;
    progressActionBar.hidden = isOpen;
    discoveryActionBar.hidden = !isOpen;

    document.querySelector(".dashboard-page").classList.toggle(
        "has-discovery-action",
        isOpen
    );

    if (isOpen) {
        discoveryMessage.textContent = "";
        renderPlateGrid();
        return;
    }

    selectedStateCode = "";
    addStateButton.disabled = true;
    renderPlateGrid();
}


// =====================================
// DISPLAY STATE DETAILS
// =====================================

function renderStatePreview() {

    const state = states.find(
        item => item.abbreviation === selectedStateCode
    );

    selectedStatePreview.innerHTML = "";

    if (!state) {

        selectedStatePreview.textContent =
            "Select a state to see its details.";

        return;

    }

    const title = document.createElement("h3");
    title.textContent = state.name;

    const capital = document.createElement("p");
    capital.textContent = `Capital: ${state.capital}`;

    const nickname = document.createElement("p");
    nickname.textContent = `Nickname: ${state.nickname || "Not listed"}`;

    const fact = document.createElement("p");

    if (Array.isArray(state.funFacts) && state.funFacts.length) {

        fact.textContent = state.funFacts[0];

    }

    selectedStatePreview.append(
        title,
        capital,
        nickname
    );

    if (fact.textContent) {
        selectedStatePreview.appendChild(fact);
    }

}


// =====================================
// RECORD STATE DISCOVERY
// =====================================

function addStateToCollection() {

    if (!selectedStateCode) {

        discoveryMessage.textContent =
            "Please select a state first.";

        return;

    }

    try {

        const result = recordStateDiscovery(selectedStateCode);

        if (result.alreadyCollected) {

            discoveryMessage.textContent =
                "You've already collected this state! No additional points awarded.";

            return;

        }

        if (result.success) {

            discoveryMessage.textContent =
                `${selectedStateCode} added! You earned ${result.pointsAwarded} points!`;

            // Update dashboard and available state choices
            activePlayer = getActivePlayer();

            selectedStateCode = "";

            addStateButton.disabled = true;

            renderDashboard();

            renderPlateGrid();

        }

    } catch (error) {

        discoveryMessage.textContent = error.message;

    }

}


// =====================================
// RENDER COLLECTION
// =====================================

function renderCollection() {

    collectionList.innerHTML = "";

    const discoveredStates = activePlayer.discoveredStates || [];

    if (discoveredStates.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "You haven't collected any states yet. Find your first plate!";

        collectionList.appendChild(message);

        return;

    }

    discoveredStates.forEach(stateCode => {

        const state = states.find(
            item => item.abbreviation === stateCode
        );

        if (!state) {
            return;
        }

        const card = document.createElement("div");

        card.className = "collected-state-card";

        const image = document.createElement("img");

        image.src = state.plateImage || "";
        image.alt = `${state.name} plate`;

        const name = document.createElement("span");

        name.textContent = state.name;

        card.append(image, name);

        collectionList.appendChild(card);

    });

}


// =====================================
// EVENT LISTENERS
// =====================================

foundPlateButton.addEventListener("click", event => {
    event.preventDefault();
    setDiscoveryPanelOpen(true);
    discoveryPanel.scrollIntoView({ behavior: "smooth", block: "start" });
});

cancelButton.addEventListener("click", () => {
    setDiscoveryPanelOpen(false);
});

addStateButton.addEventListener("click", () => {

    if (!selectedStateCode) {
        return;
    }

    try {
        const stateCode = selectedStateCode;
        const result = recordStateDiscovery(stateCode);

        if (result.success) {
            window.location.href = `./state.html?state=${encodeURIComponent(stateCode)}&added=1`;
        } else if (result.alreadyCollected) {
            discoveryMessage.textContent = "You've already collected this plate.";
        }
    } catch (error) {
        discoveryMessage.textContent = error.message;
    }

});

// =====================================
// START APPLICATION
// =====================================

initializeDashboard();
