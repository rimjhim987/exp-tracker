
const API_URL = "http://localhost:3000/api";

// ================= AUTHENTICATION =================

// Logout
const logoutButton = document.querySelector("#logoutBtn");

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
  });
}

// ================= CATEGORIES =================

const categories = [
  { name: "Housing", icon: "fa-house", color: "housing" },
  { name: "Food", icon: "fa-utensils", color: "food" },
  { name: "Transport", icon: "fa-bus", color: "transport" },
  { name: "Health", icon: "fa-pills", color: "health" },
  { name: "Entertainment", icon: "fa-film", color: "entertainment" },
  { name: "Shopping", icon: "fa-bag-shopping", color: "shopping" },
  { name: "Utilities", icon: "fa-bolt", color: "utilities" },
  { name: "Other", icon: "fa-ellipsis", color: "other" }
];

const incomeSources = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Rental income",
  "Gift",
  "Other"
];

// ================= DOM ELEMENTS =================

const addButtons = document.querySelectorAll(".addbtn");
const modalOverlay = document.querySelector(".modal-overlay");
const crossButton = document.querySelector(".cross-btn");
const cancelButton = document.querySelector(".cancle-btn");
const entryButton = document.querySelector(".entry-btn");
const descriptionInput = document.querySelector(".input-des");
const amountInput = document.querySelector(".input-amount");
const dateInput = document.querySelector(".input-date");
const categorySelect = document.querySelector(".sel-option");
const navButtons = document.querySelectorAll(".nav-btn");
const typeButtons = document.querySelectorAll(".btn");
const txList = document.querySelector(".tx-list");
const budgetList = document.querySelector(".budget-list");
const categoryList = document.querySelector(".category-list");
const periodSelector = document.querySelector(".period-selector");
const budgetEditButton = document.querySelector(".budget-edit-btn");
const topCategoryEl = document.querySelector(".category-top");
const balanceSection = document.querySelector(".balance");
const dashboardCards = document.querySelectorAll(".dashboard .card");
const transactionCard = document.querySelector(".transactions-card");
const netBalanceEl = document.querySelector(".net-expense .total");
const spentEl = document.querySelector(".spent .total");
const incomeEl = document.querySelector(".income .total");
const spentCount = document.querySelector(".spent h6 span");
const incomeCount = document.querySelector(".income h6 span");


// ================= STATE =================

let transactions = [];
let budgets = {};
let currentType = "expense";
let isBudgetEditing = false;

const today = new Date();

const localDate = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

let selectedMonth = localDate.slice(0, 7);

// ================= API REQUEST =================

async function apiRequest(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    ...(body === undefined
      ? {}
      : { body: JSON.stringify(body) })
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";

    throw new Error("Session expired. Please login again.");
  }
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed with status ${response.status}`
    );
  }

  return result;
}

// ================= HELPERS =================

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
}

function transactionsForSelectedMonth() {
  return transactions.filter(item =>
    typeof item.date === "string" &&
    item.date.startsWith(selectedMonth)
  );
}

// ================= BUDGET ROWS =================

function renderBudgetRows() {
  budgetList.innerHTML = categories.map(category => `
    <div class="budget-item" data-category="${category.name}">
      <div class="budget-icon ${category.color}">
        <i class="fa-solid ${category.icon}"></i>
      </div>

      <div class="budget-info">
        <div class="budget-name">${category.name}</div>

        <div class="progress">
          <div class="progress-fill ${category.color}"></div>
        </div>
      </div>

      <div class="budget-controls">
        <div class="budget-amounts"></div>

        <div class="budget-limit-control">
          <input
            type="number"
            min="0"
            step="0.01"
            aria-label="${category.name} monthly budget"
            placeholder="Budget"
          >
        </div>
      </div>
    </div>
  `).join("");
}

// ================= CATEGORY ROWS =================

function renderCategoryRows() {
  categoryList.innerHTML = categories.map(category => `
    <div class="category-item" data-category="${category.name}">
      <div class="category-icon ${category.color}">
        <i class="fa-solid ${category.icon}"></i>
      </div>

      <div class="category-info">
        <div class="category-name">${category.name}</div>

        <div class="category-bar">
          <div class="category-fill ${category.color}"></div>
        </div>
      </div>

      <div class="category-amount"></div>
      <div class="category-pct"></div>
    </div>
  `).join("");
}

// ================= CATEGORY OPTIONS =================

function updateCategoryOptions() {
  const options = currentType === "income"
    ? incomeSources
    : categories.map(category => category.name);

  categorySelect.innerHTML = options.map(option =>
    `<option value="${option}">${option}</option>`
  ).join("");
}

// ================= LOAD TRANSACTIONS =================

async function loadTransactions() {
  transactions = await apiRequest("/transactions");

  renderAllTransactions();
  updateSummary();
  updateCategorySummary();
}

// ================= LOAD BUDGETS =================

async function loadBudgets() {
  try {
    const savedBudgets = await apiRequest("/budgets");

    budgets = Object.fromEntries(
      savedBudgets.map(budget => [
        `${budget.month}:${budget.category}`,
        Number(budget.amount)
      ])
    );

    updateCategorySummary();

  } catch (error) {
    console.error("Could not load budgets:", error);

    alert(
      "Could not load saved budgets. Please check your connection and try again."
    );
  }
}

// ================= SAVE TRANSACTION =================

async function saveTransaction(entry) {
  await apiRequest("/transactions", {
    method: "POST",
    body: entry
  });
}

// ================= DELETE TRANSACTION =================

async function removeTransaction(id) {
  await apiRequest(
    `/transactions/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );

  await loadTransactions();
}

// ================= CLOSE MODAL =================

function closeModal() {
  modalOverlay.classList.remove("open");

  descriptionInput.value = "";
  amountInput.value = "";
  dateInput.value = "";

  currentType = "expense";

  typeButtons.forEach(button =>
    button.classList.remove("active")
  );

  typeButtons[0].classList.add("active");

  updateCategoryOptions();
}

// ================= UPDATE SUMMARY =================

function updateSummary() {
  const monthTransactions = transactionsForSelectedMonth();

  const income = monthTransactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const expenses = monthTransactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const sources = new Set(
    monthTransactions
      .filter(item => item.type === "income")
      .map(item => item.category)
  );

  netBalanceEl.textContent = formatCurrency(income - expenses);
  incomeEl.textContent = formatCurrency(income);
  spentEl.textContent = formatCurrency(expenses);

  incomeCount.textContent = sources.size;

  spentCount.textContent = monthTransactions
    .filter(item => item.type === "expense").length;
}

// ================= CATEGORY SUMMARY =================

function updateCategorySummary() {
  const totals = Object.fromEntries(
    categories.map(category => [category.name, 0])
  );

  transactionsForSelectedMonth().forEach(item => {
    if (
      item.type === "expense" &&
      Object.hasOwn(totals, item.category)
    ) {
      totals[item.category] += Number(item.amount);
    }
  });

  categories.forEach(category => {
    const spent = totals[category.name];

    const budget =
      budgets[`${selectedMonth}:${category.name}`] ?? 0;

    const budgetItem = budgetList.querySelector(
      `.budget-item[data-category="${category.name}"]`
    );

    const budgetPercent = budget > 0
      ? Math.min((spent / budget) * 100, 100)
      : spent > 0 ? 100 : 0;

    if (budgetItem) {
      budgetItem.querySelector(".budget-amounts").innerHTML =
        `${formatCurrency(spent)} <span>/ ${formatCurrency(budget)}</span>`;

      if (!isBudgetEditing) {
        budgetItem.querySelector(
          ".budget-limit-control input"
        ).value = budget === 0 ? "" : String(budget);
      }

      budgetItem.querySelector(".progress-fill").style.width =
        `${budgetPercent}%`;
    }
  });

  const totalExpenses = Object.values(totals)
    .reduce((total, amount) => total + amount, 0);

  const topCategory = categories.reduce((top, category) =>
    totals[category.name] > totals[top.name] ? category : top
  );

  topCategoryEl.textContent = totalExpenses === 0
    ? "No spending yet"
    : `Top: ${topCategory.name}`;

  categories.forEach(category => {
    const spent = totals[category.name];

    const budget =
      budgets[`${selectedMonth}:${category.name}`] ?? 0;

    const percentage = budget > 0
      ? Math.round((spent / budget) * 100)
      : null;

    const progressPercent = percentage === null
      ? spent > 0 ? 100 : 0
      : Math.min(percentage, 100);

    const categoryItem = categoryList.querySelector(
      `.category-item[data-category="${category.name}"]`
    );

    if (categoryItem) {
      categoryItem.querySelector(".category-amount").textContent =
        formatCurrency(spent);

      categoryItem.querySelector(".category-pct").textContent =
        percentage === null ? "—" : `${percentage}%`;

      categoryItem.querySelector(".category-fill").style.width =
        `${progressPercent}%`;
    }
  });
}

// ================= RENDER TRANSACTIONS =================

function renderAllTransactions() {
  txList.replaceChildren();

  const monthTransactions = transactionsForSelectedMonth()
    .slice()
    .sort((first, second) =>
      String(second.date).localeCompare(String(first.date))
    );

  if (monthTransactions.length === 0) {
    const emptyMessage = document.createElement("p");

    emptyMessage.textContent =
      "No transactions for this month yet.";

    txList.append(emptyMessage);
    return;
  }

  monthTransactions.forEach(item => {
    const category = categories.find(
      value => value.name === item.category
    );

    const row = document.createElement("div");
    row.className = "tx-item";

    const icon = document.createElement("div");
    icon.className = `tx-icon ${category?.color ?? "other"}`;

    const iconGlyph = document.createElement("i");
    iconGlyph.className =
      `fa-solid ${category?.icon ?? "fa-wallet"}`;

    icon.append(iconGlyph);

    const details = document.createElement("div");
    details.className = "tx-details";

    const name = document.createElement("div");
    name.className = "tx-name";
    name.textContent = item.description;

    const meta = document.createElement("div");
    meta.className = "tx-meta";
    meta.textContent = `${item.category} · ${item.date}`;

    details.append(name, meta);

    const amount = document.createElement("div");
    amount.className = "tx-amount";

    const isIncome = item.type === "income";

    amount.style.color = isIncome ? "#16a34a" : "#dc2626";

    amount.textContent =
      `${isIncome ? "+" : "-"}${formatCurrency(Number(item.amount))}`;

    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.dataset.id = item.id;

    deleteButton.setAttribute(
      "aria-label",
      `Delete ${item.description}`
    );

    deleteButton.textContent = "🗑️";

    row.append(icon, details, amount, deleteButton);
    txList.append(row);
  });

  txList.querySelectorAll(".delete-btn").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await removeTransaction(button.dataset.id);

      } catch (error) {
        console.error("Could not delete transaction:", error);

        alert("Could not delete transaction. Please try again.");
      }
    });
  });
}

// ================= BUDGET EDITING =================

function setBudgetEditing(editing) {
  isBudgetEditing = editing;

  budgetList.classList.toggle("editing", editing);

  budgetEditButton.textContent =
    editing ? "Save budgets" : "Edit budgets";

  budgetEditButton.classList.toggle("is-saving", editing);
}

// ================= SAVE BUDGETS =================

async function saveBudgets() {
  const entries = [
    ...budgetList.querySelectorAll(".budget-item")
  ].map(item => {
    const input = item.querySelector(
      ".budget-limit-control input"
    );

    const value = input.value.trim();

    const amount = value === "" ? 0 : Number(value);

    return {
      category: item.dataset.category,
      amount,
      isValid: Number.isFinite(amount) && amount >= 0
    };
  });

  if (entries.some(entry => !entry.isValid)) {
    alert("Enter valid monthly budgets of $0 or more.");
    return;
  }

  try {
    await apiRequest("/budgets", {
      method: "PUT",

      body: {
        month: selectedMonth,

        budgets: entries.map(({ category, amount }) => ({
          category,
          amount
        }))
      }
    });

    entries.forEach(({ category, amount }) => {
      budgets[`${selectedMonth}:${category}`] = amount;
    });

    setBudgetEditing(false);
    updateCategorySummary();

  } catch (error) {
    console.error("Could not save budgets:", error);

    alert("Could not save budgets. Please try again.");
  }
}

// ================= EVENT LISTENERS =================

// Add transaction buttons
addButtons.forEach(button => {
  button.addEventListener("click", () => {
    dateInput.value = localDate;
    modalOverlay.classList.add("open");
  });
});

// Close modal
crossButton.addEventListener("click", closeModal);
cancelButton.addEventListener("click", closeModal);

// Income / Expense type
typeButtons.forEach(button => {
  button.addEventListener("click", () => {
    typeButtons.forEach(typeButton =>
      typeButton.classList.remove("active")
    );

    button.classList.add("active");

    currentType = button.dataset.type;

    updateCategoryOptions();
  });
});

// Save transaction
entryButton.addEventListener("click", async () => {
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (
    !description ||
    !date ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    alert(
      "Please enter a description, a valid amount, and a date."
    );

    return;
  }

  try {
    await saveTransaction({
      description,
      amount,
      date,
      category: categorySelect.value,
      type: currentType
    });

    await loadTransactions();

    closeModal();

  } catch (error) {
    console.error("Could not save transaction:", error);

    alert("Could not save transaction. Please try again.");
  }
});

// Budget button
budgetEditButton.addEventListener("click", async () => {
  if (isBudgetEditing) {
    await saveBudgets();
    return;
  }

  setBudgetEditing(true);
});

// Month selector
periodSelector.addEventListener("change", () => {
  if (!periodSelector.value) {
    periodSelector.value = selectedMonth;
    return;
  }

  setBudgetEditing(false);

  selectedMonth = periodSelector.value;

  updateCategorySummary();
  renderAllTransactions();
  updateSummary();
});

// Navigation
navButtons.forEach(button => {
  button.addEventListener("click", () => {
    navButtons.forEach(navButton =>
      navButton.classList.remove("active")
    );

    button.classList.add("active");

    if (
      button.textContent.trim().toLowerCase() === "dashboard"
    ) {
      balanceSection.style.display = "flex";

      dashboardCards.forEach(card => {
        card.style.display = "block";
      });

    } else {
      balanceSection.style.display = "none";

      dashboardCards.forEach(card => {
        if (!card.classList.contains("transactions-card")) {
          card.style.display = "none";
        }
      });

      transactionCard.style.display = "block";

      renderAllTransactions();
    }
  });
});

// ================= INITIALIZATION =================

document.querySelector(".date").textContent =
  today.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric"
  });

periodSelector.value = selectedMonth;
dateInput.value = localDate;

renderBudgetRows();
renderCategoryRows();
updateCategoryOptions();

loadTransactions().catch(error => {
  console.error("Could not load transactions:", error);

  alert(
    "Could not load transactions. Make sure the backend server is running."
  );
});

loadBudgets();
