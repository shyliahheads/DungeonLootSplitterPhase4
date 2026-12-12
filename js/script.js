
// ==========================================
// PHASE 3: LOCAL APPLICATION STATE
// ==========================================

const STORAGE_KEY = "lootSplitterState";

// Phase 4: Student ID and external server address.
const STUDENT_ID = "shyliahHeads";
const SERVER_URL = "https://goldtop.hopto.org";

// The in-memory state is the single source of truth.
let loot = [];
let partySize = 1;

// Get existing HTML elements by their IDs.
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

// Phase 4: Server interface elements.
const syncServerButton = document.getElementById("syncServerBtn");
const loadServerButton = document.getElementById("loadServerBtn");
const serverMessage = document.getElementById("serverMessage");


// ==========================================
// PHASE 3: LOCAL STORAGE FUNCTIONS
// ==========================================

// Save the current valid state as one JSON object.
function saveState() {
    const state = {
        loot: loot,
        partySize: partySize
    };

    const stateJSON = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, stateJSON);
}

// Restore and validate saved information before the first interface render.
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
                typeof item.quantity === "number" &&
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

        if (
            Number.isInteger(parsedState.partySize) &&
            parsedState.partySize >= 1
        ) {
            partySize = parsedState.partySize;
        } else {
            partySize = 1;
        }

        partySizeInput.value = partySize;

    } catch (error) {
        loot = [];
        partySize = 1;
        partySizeInput.value = partySize;
    }
}


// ==========================================
// PHASE 3: LOOT FUNCTIONS
// ==========================================

// Add a validated item to the shared array.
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

    const newLoot = {
        name: name,
        value: value,
        quantity: quantity
    };

    loot.push(newLoot);

    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";
    messageDisplay.textContent = "Loot added successfully.";

    saveState();
    updateUI();
    lootNameInput.focus();
}

// Remove the selected item from the array.
function removeLoot(index) {
    loot.splice(index, 1);
    messageDisplay.textContent = "Loot item removed.";

    saveState();
    updateUI();
}


// ==========================================
// PHASE 3: UPDATE USER INTERFACE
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

    if (validPartySize) {
        partyMessage.textContent = "";
    } else if (partySizeText === "") {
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
// PHASE 3: PARTY SIZE AND RESET FUNCTIONS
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

// Validate one loot item received from the server.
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

// Validate the complete server state before using it.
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

// Display success and error messages.
function showServerMessage(message, isError = false) {
    serverMessage.textContent = message;

    if (isError) {
        serverMessage.style.color = "red";
    } else {
        serverMessage.style.color = "green";
    }
}


// ==========================================
// PHASE 4: SYNC TO SERVER
// ==========================================

async function syncToServer() {
    try {
        showServerMessage("Syncing your data...");

        // Package the current application state.
        const serverData = {
            studentId: STUDENT_ID,
            state: {
                loot: loot,
                partySize: partySize
            }
        };

        // Send the state to the external server.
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
            throw new Error("Server returned status " + response.status);
        }

        const result = await response.json();

        // Confirm the server successfully saved the data.
        if (
            result.status !== "saved" ||
            result.studentId !== STUDENT_ID
        ) {
            throw new Error("Server did not confirm the save.");
        }

        showServerMessage("Successfully synced to the server!");

    } catch (error) {
        console.error("Server sync error:", error);

        showServerMessage(
            "Sync failed. Please check your connection and try again.",
            true
        );
    }
}


// ==========================================
// PHASE 4: LOAD FROM SERVER
// ==========================================

async function loadFromServer() {
    try {
        showServerMessage("Loading data from server...");

        // Request the saved state from the external server.
        const response = await fetch(
            `${SERVER_URL}/load/${STUDENT_ID}`,
            {
                method: "GET"
            }
        );

        if (!response.ok) {
            throw new Error("Server returned status " + response.status);
        }

        const result = await response.json();

        // Verify the returned student ID.
        if (
            result === null ||
            typeof result !== "object" ||
            Array.isArray(result) ||
            result.studentId !== STUDENT_ID
        ) {
            throw new Error("Student ID does not match.");
        }

        // Handle a server response with no saved information.
        if (result.status === "empty") {
            showServerMessage(
                "No saved data was found on the server.",
                true
            );
            return;
        }

        if (result.status !== "loaded") {
            throw new Error("Unexpected server response.");
        }

        // Validate everything before changing the application state.
        if (!isValidServerState(result.state)) {
            throw new Error("The server returned invalid data.");
        }

        // Only now is it safe to replace the current application state.
        loot = result.state.loot.map(function (item) {
            return {
                name: item.name.trim(),
                value: item.value,
                quantity: item.quantity
            };
        });

        partySize = result.state.partySize;

        // Update the visible party-size input.
        partySizeInput.value = partySize;

        // Save the loaded state locally and refresh the interface.
        saveState();
        updateUI();

        showServerMessage("Successfully loaded data from the server!");

    } catch (error) {
        console.error("Server load error:", error);

        showServerMessage(
            "Load failed. Your current application data was not changed.",
            true
        );
    }
}


// ==========================================
// EVENT LISTENERS
// ==========================================

// Existing Phase 3 application events.
addLootButton.addEventListener("click", addLoot);
partySizeInput.addEventListener("input", handlePartySizeInput);
splitLootButton.addEventListener("click", updateUI);
resetAllButton.addEventListener("click", resetAll);

// New Phase 4 server events.
syncServerButton.addEventListener("click", syncToServer);
loadServerButton.addEventListener("click", loadFromServer);


// ==========================================
// PAGE LOAD
// ==========================================

// Restore local data before the first interface render.
// Server data is NOT loaded automatically.
restoreState();
updateUI();
