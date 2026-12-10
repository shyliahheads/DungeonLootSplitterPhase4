// Phase 3: store the application state under one localStorage key.
const STORAGE_KEY = "lootSplitterState";

// The in-memory state is the single source of truth while the page is open.
let loot = [];
let partySize = 1;

// Get each existing HTML element by its ID.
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

    // A first visit has no saved state, so keep the default values.
    if (savedState === null) {
        partySizeInput.value = partySize;
        return;
    }

    try {
        const parsedState = JSON.parse(savedState);

        // The overall saved structure must be an object with a loot array.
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

        // Build a fresh array and keep only individually valid loot objects.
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

        // Restore only a whole-number party size of at least one.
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
        // Malformed JSON returns the application to its default state.
        loot = [];
        partySize = 1;
        partySizeInput.value = partySize;
    }
}

// Add a validated item to the shared array, save it, then refresh the interface.
function addLoot() {
    const name = lootNameInput.value.trim();
    const valueText = lootValueInput.value;
    const quantityText = lootQuantityInput.value;
    const value = Number(valueText);
    const quantity = Number(quantityText);

    // Validate all fields before changing the application's state.
    if (name === "") {
        messageDisplay.textContent = "Please enter a loot name.";
        lootNameInput.focus();
        return;
    }

    if (valueText === "" || !Number.isFinite(value) || value < 0) {
        messageDisplay.textContent = "Enter a valid loot value of zero or greater.";
        lootValueInput.focus();
        return;
    }

    if (quantityText === "" || !Number.isInteger(quantity) || quantity < 1) {
        messageDisplay.textContent = "Enter a whole-number quantity of at least 1.";
        lootQuantityInput.focus();
        return;
    }

    // Store related item information together in one plain object literal.
    const newLoot = {
        name: name,
        value: value,
        quantity: quantity
    };

    loot.push(newLoot);

    // Clear the form after a successful addition.
    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";
    messageDisplay.textContent = "Loot added successfully.";

    saveState();
    updateUI();
    lootNameInput.focus();
}

// Remove the selected item from the array, save the change, and render again.
function removeLoot(index) {
    loot.splice(index, 1);
    messageDisplay.textContent = "Loot item removed.";

    saveState();
    updateUI();
}

// Read the current state, calculate values, render rows, and control visibility.
// This function does not read from or write to localStorage.
function updateUI() {
    let total = 0;

    // Calculate the total currency value using value multiplied by quantity.
    for (let i = 0; i < loot.length; i++) {
        total += loot[i].value * loot[i].quantity;
    }

    // Clear the previous rows so the table is rebuilt from the array.
    lootRows.textContent = "";

    // Validate the visible party-size field for the current display.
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

    // Decide whether the empty-state message or the table should appear.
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

        // Render each current item and attach its own Remove button.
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
            removeButton.setAttribute("aria-label", "Remove " + loot[i].name);

            // Capture this row's index so the correct item is removed.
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

        // The running total depends only on the loot array.
        totalValueDisplay.textContent = "Total Loot: $" + total.toFixed(2);

        if (validPartySize) {
            const share = total / visiblePartySize;

            splitTotalDisplay.textContent = "Total Loot: $" + total.toFixed(2);

            lootPerMemberDisplay.textContent =
                "Loot Per Party Member: $" + share.toFixed(2);

            splitTotalDisplay.classList.remove("hidden");
            lootPerMemberDisplay.classList.remove("hidden");

            splitLootButton.disabled = false;

            splitMessage.textContent =
                "The current total is divided evenly among " +
                visiblePartySize + " party member(s).";
        } else {
            // Keep the Loot List total visible, but hide invalid split results.
            splitTotalDisplay.classList.add("hidden");
            lootPerMemberDisplay.classList.add("hidden");

            splitLootButton.disabled = true;
            splitMessage.textContent = "";
        }
    }
}

// A valid party-size change updates state and storage.
// An invalid visible value does not replace the last valid saved value.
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

// Reset both in-memory state and the saved state.
function resetAll() {
    loot = [];
    partySize = 1;
    partySizeInput.value = 1;

    localStorage.removeItem(STORAGE_KEY);

    messageDisplay.textContent = "";
    updateUI();
}

// Register all application events in this external JavaScript file.
addLootButton.addEventListener("click", addLoot);
partySizeInput.addEventListener("input", handlePartySizeInput);
splitLootButton.addEventListener("click", updateUI);
resetAllButton.addEventListener("click", resetAll);

// Page-load lifecycle: restore saved state before the first interface render.
restoreState();
updateUI();
