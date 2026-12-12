
// ==========================================
// PHASE 3: APPLICATION STATE
// ==========================================

const STORAGE_KEY = "lootSplitterState";

// PHASE 4: SERVER SETTINGS
const STUDENT_ID = "shyliahHeads";
const SERVER_URL = "https://goldtop.hopto.org";

let loot = [];
let partySize = 1;

// Existing HTML elements
const partySizeInput = document.getElementById("partySize");
const partyMessage = document.getElementById("partyMessage");

const lootNameInput = document.getElementById("lootName");
const lootValueInput = document.getElementById("lootValue");
const lootQuantityInput = document.getElementById("lootQuantity");
const addLootButton = document.getElementById("addLoot");
const messageDisplay = document.getElementById("message");

const noLootMessage = document.getElementById("noLootMessage");
const lootTable = document.getElementById("lootTable");
const lootRows = document.getElementById("lootRows");
const totalValueDisplay = document.getElementById("totalValue");

const splitLootButton = document.getElementById("splitLoot");
const resetAllButton = document.getElementById("resetAll");
const splitTotalDisplay = document.getElementById("splitTotal");
const lootPerMemberDisplay = document.getElementById("lootPerMember");
const splitMessage = document.getElementById("splitMessage");

// Phase 4 server elements
const syncServerButton = document.getElementById("syncServerBtn");
const loadServerButton = document.getElementById("loadServerBtn");
const serverMessage = document.getElementById("serverMessage");


// ==========================================
// PHASE 3: LOCAL STORAGE
// ==========================================

function saveState() {
    const state = {
        loot: loot,
        partySize: partySize
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function restoreState() {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (savedState === null) {
        partySizeInput.value = partySize;
        return;
    }

    try {
        const parsedState = JSON.parse(savedState);

        if (
            parsedState === null ||
            typeof parsedState !== "object" ||
            Array.isArray(parsedState) ||
            !Array.isArray(parsedState.loot)
        ) {
            loot = [];
            partySize = 1;
            partySizeInput.value = partySize;
            return;
        }

        const restoredLoot = [];

        for (let i = 0; i < parsedState.loot.length; i++) {
            const item = parsedState.loot[i];

            const validItem =
                item !== null &&
                typeof item === "object" &&
                !Array.isArray(item) &&
                typeof item.name === "string" &&
                item.name.trim() !== "" &&
                typeof item.value === "number" &&
                Number.isFinite(item.value) &&
                item.value >= 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity >= 1;

            if (validItem) {
                restoredLoot.push({
                    name: item.name.trim(),
                    value: item.value,
                    quantity: item.quantity
                });
            }
        }

        loot = restoredLoot;

        partySize =
            Number.isInteger(parsedState.partySize) &&
            parsedState.partySize >= 1
                ? parsedState.partySize
                : 1;

        partySizeInput.value = partySize;

    } catch (error) {
        loot = [];
        partySize = 1;
        partySizeInput.value = partySize;
    }
}


// ==========================================
// PHASE 3: ADD AND REMOVE LOOT
// ==========================================

function addLoot() {
    const name = lootNameInput.value.trim();
    const valueText = lootValueInput.value;
    const quantityText = lootQuantityInput.value;
    const value = Number(valueText);
    const quantity = Number(quantityText);

    if (name === "") {
        messageDisplay.textContent = "Please enter a loot name.";
        lootNameInput.focus();
        return;
    }

    if (valueText === "" || !Number.isFinite(value) || value < 0) {
        messageDisplay.textContent =
            "Enter a valid loot value of zero or greater.";
        lootValueInput.focus();
        return;
    }

    if (
        quantityText === "" ||
        !Number.isInteger(quantity) ||
        quantity < 1
    ) {
        messageDisplay.textContent =
            "Enter a whole-number quantity of at least 1.";
        lootQuantityInput.focus();
        return;
    }

    loot.push({
        name: name,
        value: value,
        quantity: quantity
    });

    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";

    messageDisplay.textContent = "Loot added successfully.";

    saveState();
    updateUI();

    lootNameInput.focus();
}

function removeLoot(index) {
    loot.splice(index, 1);

    messageDisplay.textContent = "Loot item removed.";

    saveState();
    updateUI();
}


// ==========================================
// PHASE 3: UPDATE INTERFACE
// ==========================================

function updateUI() {
    let total = 0;

    for (let i = 0; i < loot.length; i++) {
        total += loot[i].value * loot[i].quantity;
    }

    lootRows.textContent = "";

    const partySizeText = partySizeInput.value;
    const visiblePartySize = Number(partySizeText);

    const validPartySize =
        partySizeText !== "" &&
        Number.isInteger(visiblePartySize) &&
        visiblePartySize >= 1;

    if (validPartySize || partySizeText === "") {
        partyMessage.textContent = "";
    } else {
        partyMessage.textContent =
            "Enter a whole number of party members (1 or greater).";
    }

    if (loot.length === 0) {
        noLootMessage.classList.remove("hidden");
        lootTable.classList.add("hidden");
        totalValueDisplay.classList.add("hidden");
        splitTotalDisplay.classList.add("hidden");
        lootPerMemberDisplay.classList.add("hidden");
        splitLootButton.disabled = true;
        splitMessage.textContent = "";

    } else {
        noLootMessage.classList.add("hidden");
        lootTable.classList.remove("hidden");
        totalValueDisplay.classList.remove("hidden");

        for (let i = 0; i < loot.length; i++) {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = loot[i].name;

            const valueCell = document.createElement("td");
            valueCell.textContent = "$" + loot[i].value.toFixed(2);

            const quantityCell = document.createElement("td");
            quantityCell.textContent = loot[i].quantity;

            const actionCell = document.createElement("td");
            const removeButton = document.createElement("button");

            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.setAttribute(
                "aria-label",
                "Remove " + loot[i].name
            );

            removeButton.addEventListener("click", function () {
                removeLoot(i);
            });

            actionCell.appendChild(removeButton);
            row.appendChild(nameCell);
            row.appendChild(valueCell);
            row.appendChild(quantityCell);
            row.appendChild(actionCell);

            lootRows.appendChild(row);
        }

        totalValueDisplay.textContent =
            "Total Loot: $" + total.toFixed(2);

        if (validPartySize) {
            const share = total / visiblePartySize;

            splitTotalDisplay.textContent =
                "Total Loot: $" + total.toFixed(2);

            lootPerMemberDisplay.textContent =
                "Loot Per Party Member: $" + share.toFixed(2);

            splitTotalDisplay.classList.remove("hidden");
            lootPerMemberDisplay.classList.remove("hidden");

            splitLootButton.disabled = false;

            splitMessage.textContent =
                "The current total is divided evenly among " +
                visiblePartySize + " party member(s).";

        } else {
            splitTotalDisplay.classList.add("hidden");
            lootPerMemberDisplay.classList.add("hidden");

            splitLootButton.disabled = true;
            splitMessage.textContent = "";
        }
    }
}


// ==========================================
// PHASE 3: PARTY SIZE AND RESET
// ==========================================

function handlePartySizeInput() {
    const enteredText = partySizeInput.value;
    const enteredPartySize = Number(enteredText);

    const validPartySize =
        enteredText !== "" &&
        Number.isInteger(enteredPartySize) &&
        enteredPartySize >= 1;

    if (validPartySize) {
        partySize = enteredPartySize;
        saveState();
    }

    updateUI();
}

function resetAll() {
    loot = [];
    partySize = 1;

    partySizeInput.value = 1;

    localStorage.removeItem(STORAGE_KEY);

    messageDisplay.textContent = "";
    updateUI();
}


// ==========================================
// PHASE 4: SERVER VALIDATION
// ==========================================

function isValidServerLootItem(item) {
    return (
        item !== null &&
        typeof item === "object" &&
        !Array.isArray(item) &&
        typeof item.name === "string" &&
        item.name.trim() !== "" &&
        typeof item.value === "number" &&
        Number.isFinite(item.value) &&
        item.value >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1
    );
}

function isValidServerState(state) {
    return (
        state !== null &&
        typeof state === "object" &&
        !Array.isArray(state) &&
        Array.isArray(state.loot) &&
        Number.isInteger(state.partySize) &&
        state.partySize >= 1 &&
        state.loot.every(isValidServerLootItem)
    );
}

function showServerMessage(message, isError = false) {
    serverMessage.textContent = message;
    serverMessage.style.color = isError ? "red" : "green";
}


// ==========================================
// PHASE 4: SYNC TO EXTERNAL SERVER
// ==========================================

async function syncToServer() {
    try {
        showServerMessage("Syncing data to server...");

        const serverData = {
            studentId: STUDENT_ID,
            state: {
                loot: loot,
                partySize: partySize
            }
        };

        const response = await fetch(
            `${SERVER_URL}/save/${STUDENT_ID}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(serverData)
            }
        );

        if (!response.ok) {
            throw new Error("HTTP error: " + response.status);
        }

        const result = await response.json();

        // Verify the server acknowledgment before displaying success.
        if (
            result === null ||
            typeof result !== "object" ||
            Array.isArray(result) ||
            result.status !== "saved" ||
            result.studentId !== STUDENT_ID
        ) {
            throw new Error("Server save confirmation was invalid.");
        }

        showServerMessage("Successfully synced to server!");

    } catch (error) {
        console.error("Sync error:", error);

        showServerMessage(
            "Server sync failed: " + error.message,
            true
        );
    }
}


// ==========================================
// PHASE 4: LOAD FROM EXTERNAL SERVER
// ==========================================

async function loadFromServer() {
    try {
        showServerMessage("Loading data from server...");

        const response = await fetch(
            `${SERVER_URL}/load/${STUDENT_ID}`,
            {
                method: "GET"
            }
        );

        if (!response.ok) {
            throw new Error("HTTP error: " + response.status);
        }

        const result = await response.json();

        if (
            result === null ||
            typeof result !== "object" ||
            Array.isArray(result) ||
            result.studentId !== STUDENT_ID
        ) {
            throw new Error("Student ID does not match.");
        }

        if (result.status === "empty") {
            showServerMessage(
                "No saved information was found on the server."
            );
            return;
        }

        if (result.status !== "loaded") {
            throw new Error("Unexpected server response.");
        }

        // Validate the complete response before changing local state.
        if (!isValidServerState(result.state)) {
            throw new Error("Server returned invalid loot data.");
        }

        // Assign only after all validation succeeds.
        loot = result.state.loot.map(function (item) {
            return {
                name: item.name.trim(),
                value: item.value,
                quantity: item.quantity
            };
        });

        partySize = result.state.partySize;

        partySizeInput.value = partySize;

        saveState();
        updateUI();

        showServerMessage("Successfully loaded data from server!");

    } catch (error) {
        console.error("Load error:", error);

        showServerMessage(
            "Server load failed: " + error.message,
            true
        );
    }
}


// ==========================================
// EVENT LISTENERS
// ==========================================

// Existing application events.
addLootButton.addEventListener("click", addLoot);
partySizeInput.addEventListener("input", handlePartySizeInput);
splitLootButton.addEventListener("click", updateUI);
resetAllButton.addEventListener("click", resetAll);

// Phase 4 server events.
syncServerButton.addEventListener("click", syncToServer);
loadServerButton.addEventListener("click", loadFromServer);


// ==========================================
// INITIAL PAGE LOAD
// ==========================================

restoreState();
updateUI();
