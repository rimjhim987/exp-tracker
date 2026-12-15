
const addbtn = document.querySelectorAll(".addbtn");
const modelOverlay = document.querySelector(".modal-overlay");
const crossBtn = document.querySelector(".cross-btn");
const cancleBtn = document.querySelector(".cancle-btn");
const entryBtn = document.querySelector(".entry-btn");

const descInput = document.querySelector(".input-des");
const amountInput = document.querySelector(".input-amount");
const dateInput = document.querySelector(".input-date");
const categorySelect = document.querySelector(".sel-option");

const navbtn = document.querySelectorAll(".nav-btn");
const toggleBtn = document.querySelectorAll(".btn");

const txList = document.querySelector(".tx-list");

const balanceSection = document.querySelector(".balance");
const dashboardCards = document.querySelectorAll(".dashboard .card");
const transactionCard = document.querySelector(".transactions-card");

const netBalanceEl = document.querySelector(".net-expense .total");
const spentEl = document.querySelector(".spent .total");
const incomeEl = document.querySelector(".income .total");

const spentCount = document.querySelector(".spent h6 span");
const incomeCount = document.querySelector(".income h6 span");

let transactions = [];
let currentType = "expense";

const budgetLimit = {
    Housing: 2000,
    Food: 400,
    Transport: 150,
    Health: 200,
    Entertainment: 100,
    Shopping: 250,
    Utilities: 120,
    Other: 100
};

async function loadTransactions() {

    try {

        const response = await fetch(
            "http://localhost:3000/api/transactions"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch transactions");
        }

        transactions = await response.json();

        renderAllTransactions();
        updateSummary();
        updateCategorySummary();

    } catch (error) {

        console.error("Error loading transactions:", error);

    }

}


async function saveTransaction(entry) {

    const response = await fetch(
        "http://localhost:3000/api/transactions",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(entry)
        }
    );

    if (!response.ok) {
        throw new Error("Failed to save transaction");
    }

    return await response.json();

}


// ===============================
// DELETE TRANSACTION FROM DATABASE
// ===============================

async function removeTransaction(id) {

    try {

        const response = await fetch(
            `http://localhost:3000/api/transactions/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete transaction");
        }

        await loadTransactions();

    } catch (error) {

        console.error("Error deleting transaction:", error);

        alert("Unable to delete transaction.");

    }

}


// ===============================
// CLOSE MODAL
// ===============================

function closeModal() {

    modelOverlay.classList.remove("open");

    descInput.value = "";
    amountInput.value = "";
    dateInput.value = "";

    categorySelect.selectedIndex = 0;

    currentType = "expense";

    toggleBtn.forEach(btn => {
        btn.classList.remove("active");
    });

    toggleBtn[0]?.classList.add("active");

}


// ===============================
// OPEN MODAL
// ===============================

addbtn.forEach(btn => {

    btn.addEventListener("click", () => {

        modelOverlay.classList.add("open");

    });

});

crossBtn.addEventListener("click", closeModal);
cancleBtn.addEventListener("click", closeModal);


// ===============================
// INCOME / EXPENSE TOGGLE
// ===============================

toggleBtn.forEach(btn => {

    btn.addEventListener("click", () => {

        toggleBtn.forEach(b => {
            b.classList.remove("active");
        });

        btn.classList.add("active");

        currentType = btn.dataset.type;

    });

});


// ===============================
// ADD NEW TRANSACTION
// ===============================

entryBtn.addEventListener("click", async () => {

    const description = descInput.value.trim();

    const amount = Number(amountInput.value);

    const date = dateInput.value;

    const category = categorySelect.value;

    if (
        !description ||
        !date ||
        !category ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {

        alert("Please fill all fields correctly.");

        return;

    }

    const entry = {
        description,
        amount,
        date,
        category,
        type: currentType
    };

    try {

        entryBtn.disabled = true;

        await saveTransaction(entry);

        await loadTransactions();

        closeModal();

    } catch (error) {

        console.error("Error saving transaction:", error);

        alert("Unable to save transaction.");

    } finally {

        entryBtn.disabled = false;

    }

});


// ===============================
// RENDER ALL TRANSACTIONS
// ===============================

function renderAllTransactions() {

    txList.innerHTML = "";

    if (transactions.length === 0) {

        txList.innerHTML = "<p>No transactions yet.</p>";

        return;

    }

    const list = [...transactions].reverse();

    list.forEach(item => {

        const sign = item.type === "expense" ? "-" : "+";

        const color =
            item.type === "expense"
                ? "#dc2626"
                : "#16a34a";

        txList.innerHTML += `

            <div class="tx-item">

                <div class="tx-icon ${String(item.category).toLowerCase()}">
                    <i class="fa-solid fa-wallet"></i>
                </div>

                <div class="tx-details">

                    <div class="tx-name">
                        ${item.description}
                    </div>

                    <div class="tx-meta">
                        ${item.category} • ${item.date}
                    </div>

                </div>

                <div class="tx-amount" style="color:${color}">
                    ${sign}$${Number(item.amount).toFixed(2)}
                </div>

                <button
                    class="delete-btn"
                    data-id="${item.id}"
                    style="border:none;background:none;cursor:pointer;font-size:18px;"
                >
                    🗑️
                </button>

            </div>

        `;

    });

    addDeleteEvent();

}


// ===============================
// DELETE BUTTON EVENT
// ===============================

function addDeleteEvent() {

    document.querySelectorAll(".delete-btn").forEach(btn => {

        btn.addEventListener("click", async () => {

            const id = btn.dataset.id;

            await removeTransaction(id);

        });

    });

}


// ===============================
// UPDATE DASHBOARD SUMMARY
// ===============================

function updateSummary() {

    let income = 0;
    let expense = 0;

    transactions.forEach(item => {

        const amount = Number(item.amount);

        if (item.type === "income") {

            income += amount;

        } else {

            expense += amount;

        }

    });

    netBalanceEl.textContent =
        `$${(income - expense).toFixed(2)}`;

    incomeEl.textContent =
        `$${income.toFixed(2)}`;

    spentEl.textContent =
        `$${expense.toFixed(2)}`;

    incomeCount.textContent =
        transactions.filter(t => t.type === "income").length;

    spentCount.textContent =
        transactions.filter(t => t.type === "expense").length;

}


// ===============================
// UPDATE CATEGORY SUMMARY
// ===============================

function updateCategorySummary() {

    const totals = {
        Housing: 0,
        Food: 0,
        Transport: 0,
        Health: 0,
        Entertainment: 0,
        Shopping: 0,
        Utilities: 0,
        Other: 0
    };

    transactions.forEach(item => {

        if (
            item.type === "expense" &&
            Object.hasOwn(totals, item.category)
        ) {

            totals[item.category] += Number(item.amount);

        }

    });


    // Update Budget Tracking

    document.querySelectorAll(".budget-item").forEach(item => {

        const category =
            item.querySelector(".budget-name").textContent.trim();

        const spent = totals[category] || 0;

        const limit = budgetLimit[category];

        if (!limit) return;

        item.querySelector(".budget-amounts").innerHTML =
            `$${spent.toFixed(2)} <span>/ $${limit}</span>`;

        const percent =
            Math.min((spent / limit) * 100, 100);

        item.querySelector(".progress-fill").style.width =
            percent + "%";

    });


    // Update Category Summary

    const totalExpense = Object.values(totals)
        .reduce((a, b) => a + b, 0);

    document.querySelectorAll(".category-item").forEach(item => {

        const category =
            item.querySelector(".category-name").textContent.trim();

        const spent = totals[category] || 0;

        item.querySelector(".category-amount").textContent =
            `$${spent.toFixed(2)}`;

        const percent =
            totalExpense === 0
                ? 0
                : Math.round((spent / totalExpense) * 100);

        item.querySelector(".category-pct").textContent =
            percent + "%";

        item.querySelector(".category-fill").style.width =
            percent + "%";

    });

}


// ===============================
// NAVIGATION
// ===============================

navbtn.forEach(btn => {

    btn.addEventListener("click", () => {

        navbtn.forEach(b => {
            b.classList.remove("active");
        });

        btn.classList.add("active");

        const page = btn.textContent.trim().toLowerCase();

        if (page === "dashboard") {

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


// ===============================
// INITIAL LOAD
// ===============================

loadTransactions();
