
import express from "express";
import cors from "cors";
import Database from "better-sqlite3";

const app = express();

app.use(cors());
app.use(express.json());

// Connect existing SQLite database
const db = new Database("expense.db");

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

// Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
