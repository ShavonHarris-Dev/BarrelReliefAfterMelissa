// index.js

const maxWeightInput = document.getElementById("max-weight");
const costPerBarrelInput = document.getElementById("cost-per-barrel");

const itemNameInput = document.getElementById("item-name");
const itemWeightInput = document.getElementById("item-weight");
const addItemBtn = document.getElementById("add-item-btn");

const itemsBody = document.getElementById("items-body");
const optimizeBtn = document.getElementById("optimize-btn");

const errorEl = document.getElementById("error");
const summaryText = document.getElementById("summary-text");
const costText = document.getElementById("cost-text");
const barrelsContainer = document.getElementById("barrels-container");

let items = [];
let nextId = 1;

addItemBtn.addEventListener("click", handleAddItem);
itemWeightInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleAddItem();
  }
});
optimizeBtn.addEventListener("click", handleOptimize);

function handleAddItem() {
  clearError();

  const name = itemNameInput.value.trim();
  const weightValue = itemWeightInput.value.trim();
  const weight = Number(weightValue);

  if (!name) {
    setError("Please enter an item name.");
    return;
  }
  if (!weightValue || Number.isNaN(weight) || weight <= 0) {
    setError("Please enter a valid weight in pounds.");
    return;
  }

  const newItem = { id: nextId++, name, weight };
  items.push(newItem);

  itemNameInput.value = "";
  itemWeightInput.value = "";
  itemNameInput.focus();

  renderItemsTable();
  clearSummaryAndBarrels();
}

function handleDeleteItem(id) {
  items = items.filter((item) => item.id !== id);
  renderItemsTable();
  clearSummaryAndBarrels();
}

function handleOptimize() {
  clearError();

  if (items.length === 0) {
    setError("Add at least one item before optimizing.");
    return;
  }

  const maxWeight = Number(maxWeightInput.value);
  const costPerBarrel = Number(costPerBarrelInput.value || 0);

  if (Number.isNaN(maxWeight) || maxWeight <= 0) {
    setError("Max weight per barrel must be a positive number.");
    return;
  }

  if (costPerBarrel < 0 || Number.isNaN(costPerBarrel)) {
    setError("Cost per barrel must be zero or a positive number.");
    return;
  }

  const barrels = packBarrels(items, maxWeight);
  renderSummary(barrels, maxWeight);
  renderCost(barrels, maxWeight, costPerBarrel);
  renderBarrels(barrels, maxWeight);
}

function packBarrels(items, maxWeight) {
  // First Fit Decreasing: sort by weight desc, then pack greedily
  const sorted = [...items].sort((a, b) => b.weight - a.weight);
  const barrels = []; // {items: [], totalWeight: number}

  for (const item of sorted) {
    let placed = false;

    for (const barrel of barrels) {
      if (barrel.totalWeight + item.weight <= maxWeight + 1e-6) {
        barrel.items.push(item);
        barrel.totalWeight += item.weight;
        placed = true;
        break;
      }
    }

    if (!placed) {
      barrels.push({
        items: [item],
        totalWeight: item.weight,
      });
    }
  }

  return barrels;
}

function renderItemsTable() {
  itemsBody.innerHTML = "";

  if (items.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 3;
    cell.textContent = "No items added yet.";
    cell.style.opacity = "0.8";
    row.appendChild(cell);
    itemsBody.appendChild(row);
    return;
  }

  for (const item of items) {
    const row = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;

    const weightTd = document.createElement("td");
    weightTd.textContent = item.weight.toFixed(1);

    const actionTd = document.createElement("td");
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "icon-btn";
    deleteBtn.textContent = "Remove";
    deleteBtn.addEventListener("click", () => handleDeleteItem(item.id));
    actionTd.appendChild(deleteBtn);

    row.appendChild(nameTd);
    row.appendChild(weightTd);
    row.appendChild(actionTd);

    itemsBody.appendChild(row);
  }
}

function renderSummary(barrels, maxWeight) {
  const totalWeight = barrels.reduce((sum, b) => sum + b.totalWeight, 0);
  const fullCapacity = barrels.length * maxWeight;
  const utilization = fullCapacity > 0 ? (totalWeight / fullCapacity) * 100 : 0;

  summaryText.textContent =
    `Total items weight: ${totalWeight.toFixed(1)} lb\n` +
    `Barrels needed: ${barrels.length} (max ${maxWeight.toFixed(1)} lb each)\n` +
    `Average utilization: ${utilization.toFixed(1)}% of capacity`;
}

function renderCost(barrels, maxWeight, costPerBarrel) {
  const totalWeight = barrels.reduce((sum, b) => sum + b.totalWeight, 0);
  const totalCost = costPerBarrel * barrels.length;
  const costPerPound = totalWeight > 0 ? totalCost / totalWeight : 0;

  if (costPerBarrel === 0) {
    costText.textContent =
      `Barrels: ${barrels.length}\n` +
      `Add a cost per barrel above to see cost details.`;
    return;
  }

  costText.textContent =
    `Cost per barrel: $${costPerBarrel.toFixed(2)}\n` +
    `Total shipping cost: $${totalCost.toFixed(2)}\n` +
    `Effective cost per pound shipped: $${costPerPound.toFixed(2)} / lb`;
}

function renderBarrels(barrels, maxWeight) {
  barrelsContainer.innerHTML = "";

  if (barrels.length === 0) {
    const p = document.createElement("p");
    p.className = "result";
    p.textContent = "No barrels yet. Add items and optimize.";
    barrelsContainer.appendChild(p);
    return;
  }

  barrels.forEach((barrel, index) => {
    const card = document.createElement("div");
    card.className = "barrel-card";

    const header = document.createElement("div");
    header.className = "barrel-header";

    const title = document.createElement("strong");
    title.textContent = `Barrel ${index + 1}`;

    const utilization = (barrel.totalWeight / maxWeight) * 100;
    const meta = document.createElement("span");
    meta.textContent =
      `${barrel.totalWeight.toFixed(1)} / ${maxWeight.toFixed(1)} lb ` +
      `(${utilization.toFixed(1)}% full)`;

    header.appendChild(title);
    header.appendChild(meta);

    const list = document.createElement("ul");
    list.className = "barrel-items";

    barrel.items.forEach((item) => {
      const li = document.createElement("li");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = item.name;

      const weightSpan = document.createElement("span");
      weightSpan.textContent = `${item.weight.toFixed(1)} lb`;

      li.appendChild(nameSpan);
      li.appendChild(weightSpan);
      list.appendChild(li);
    });

    card.appendChild(header);
    card.appendChild(list);
    barrelsContainer.appendChild(card);
  });
}

function setError(msg) {
  errorEl.textContent = msg;
}

function clearError() {
  errorEl.textContent = "";
}

function clearSummaryAndBarrels() {
  summaryText.textContent = "No items yet. Add items to see totals.";
  costText.textContent = "Cost details will appear here after optimization.";
  barrelsContainer.innerHTML =
    '<p class="result">No barrels yet. Add items and optimize.</p>';
}

// Initial render
renderItemsTable();
clearSummaryAndBarrels();
