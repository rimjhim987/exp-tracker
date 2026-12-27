import express from "express";
import cors from "cors";
import Database from "better-sqlite3";

const app = express();

app.use(cors());
app.use(express.json());

// Connect existing SQLite database
const db = new Database("expense.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        category TEXT NOT NULL,
        type TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budgets (
        month TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL CHECK (amount >= 0),
        PRIMARY KEY (month, category)
    )
`);

console.log("SQLite Database Connected!");

// GET: Fetch all transactions
app.get("/api/transactions", (req, res) => {
    const transactions = db.prepare(
        "SELECT * FROM transactions ORDER BY id DESC"
    ).all();

    res.json(transactions);
});

// POST: Add a new transaction
app.post("/api/transactions", (req, res) => {
    const { description, amount, date, category, type } = req.body;

    if (!description || !amount || !date || !category || !type) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const result = db.prepare(`
        INSERT INTO transactions
        (description, amount, date, category, type)
        VALUES (?, ?, ?, ?, ?)
    `).run(description, amount, date, category, type);

    res.status(201).json({
        message: "Transaction added successfully",
        id: result.lastInsertRowid
    });
});

// DELETE: Remove a transaction
app.delete("/api/transactions/:id", (req, res) => {
    const { id } = req.params;

    const result = db.prepare(
        "DELETE FROM transactions WHERE id = ?"
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Transaction not found"
        });
    }

    res.json({
        message: "Transaction deleted successfully"
    });
});

// GET: Fetch all saved budgets
app.get("/api/budgets", (req, res) => {
    const budgets = db.prepare(
        "SELECT month, category, amount FROM budgets ORDER BY month DESC, category"
    ).all();

    res.json(budgets);
});

// PUT: Save budgets for a month
app.put("/api/budgets", (req, res) => {
    const { month, budgets } = req.body;
    const validMonth = typeof month === "string" &&
        /^\d{4}-(0[1-9]|1[0-2])$/.test(month);

    if (!validMonth || !Array.isArray(budgets)) {
        return res.status(400).json({
            message: "A valid month and a budgets array are required"
        });
    }

    const hasInvalidBudget = budgets.some(budget =>
        !budget ||
        typeof budget.category !== "string" ||
        !budget.category.trim() ||
        typeof budget.amount !== "number" ||
        !Number.isFinite(budget.amount) ||
        budget.amount < 0
    );

    if (hasInvalidBudget) {
        return res.status(400).json({
            message: "Each budget must have a category and a non-negative amount"
        });
    }

    const saveBudgets = db.transaction(entries => {
        const upsertBudget = db.prepare(`
            INSERT INTO budgets (month, category, amount)
            VALUES (?, ?, ?)
            ON CONFLICT(month, category)
            DO UPDATE SET amount = excluded.amount
        `);

        entries.forEach(({ category, amount }) => {
            upsertBudget.run(month, category, amount);
        });
    });

    saveBudgets(budgets);
    res.json({ message: "Budgets saved successfully" });
});

// Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
