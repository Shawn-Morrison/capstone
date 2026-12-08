
import { getStates } from "./states.js";
import { getActivePlayer } from "./storage.js";

const stateName = document.getElementById("state-name");
const stateNickname = document.getElementById("state-nickname");
const statePlateImage = document.getElementById("state-plate-image");

const stateFlagImage = document.getElementById("state-flag-image");
const stateCapital = document.getElementById("state-capital");
const stateAbbreviation = document.getElementById("state-abbreviation");

const stateFactsList = document.getElementById("state-facts-list");
const stateTypeLabel = document.getElementById("state-type-label");
const stateCapitalLabel = document.getElementById("state-capital-label");
const collectionToast = document.getElementById("collection-toast");

async function initializeStatePage() {
    const player = getActivePlayer();

    if (!player) {
        window.location.href = "./players.html";
        return;
    }

    const abbreviation = new URLSearchParams(window.location.search)
        .get("state");
    const searchParams = new URLSearchParams(window.location.search);
    const showAddedToast = searchParams.get("added") === "1";

    if (!abbreviation) {
        window.location.href = "./collection.html";
        return;
    }

    const states = await getStates();

    const state = states.find(
        item => item.abbreviation === abbreviation.toUpperCase()
    );

    if (!state) {
        window.location.href = "./collection.html";
        return;
    }

    const collected = (player.discoveredStates || []).some(
        code => String(code).toUpperCase() === state.abbreviation
    );

    if (!collected) {
        window.location.href = "./collection.html";
        return;
    }

    document.title = `${state.name} | License Plate Scavenger Hunt`;

    stateName.textContent = state.name;
    stateNickname.textContent = state.nickname || "";

    if (stateTypeLabel) {
        stateTypeLabel.textContent = state.abbreviation === "DC"
            ? "COLLECTED DISTRICT"
            : state.abbreviation === "ON"
                ? "COLLECTED PROVINCE"
                : "COLLECTED STATE";
    }

    if (stateCapitalLabel) {
        if (!state.isBonus) {
            stateCapitalLabel.textContent = "STATE CAPITAL";
        } else if (state.abbreviation === "DC") {
            stateCapitalLabel.textContent = "DISTRICT SEAT";
        } else {
            stateCapitalLabel.textContent = "CAPITAL";
        }
    }

    statePlateImage.src = state.plateImage;
    statePlateImage.alt = `${state.name} license plate`;

    stateFlagImage.src = state.flag;
    stateFlagImage.alt = `${state.name} flag`;

    stateCapital.textContent = state.capital;
    stateAbbreviation.textContent = state.abbreviation;

    stateFactsList.innerHTML = "";

    (state.funFacts || []).slice(0, 3).forEach((fact, index) => {
        const card = document.createElement("article");
        card.className = "state-fact-card";

        const number = document.createElement("span");
        number.className = "fact-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const text = document.createElement("p");
        text.textContent = fact;

        card.append(number, text);
        stateFactsList.appendChild(card);
    });

    if (showAddedToast && collectionToast) {
        collectionToast.hidden = false;
        window.requestAnimationFrame(() => collectionToast.classList.add("is-visible"));

        window.setTimeout(() => collectionToast.classList.remove("is-visible"), 1700);
        window.setTimeout(() => { collectionToast.hidden = true; }, 2000);

        searchParams.delete("added");
        const updatedQuery = searchParams.toString();
        const cleanUrl = updatedQuery
            ? `${window.location.pathname}?${updatedQuery}`
            : window.location.pathname;
        window.history.replaceState({}, "", cleanUrl);
    }
}

initializeStatePage();
