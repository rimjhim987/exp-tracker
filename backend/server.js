import express from "express";
import cors from "cors";
import "dotenv/config";
import userRoutes from "./user.js";
import authMiddleware from "./authMiddleware.js";

import db from "./db.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", userRoutes);
app.use("/api/auth" , authMiddleware)

const PORT = 3000;

async function createTables() {
        await db.execute(`
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                description TEXT NOT NULL,
                amount REAL NOT NULL,
                date TEXT NOT NULL,
                category TEXT,
                type TEXT NOT NULL
            )
            `)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS budgets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            month TEXT NOT NULL,
            category TEXT NOT NULL,
            amount REAL NOT NULL DEFAULT 0,
            UNIQUE(month, category)
            )
            `)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        `);
     console.log("Transactions table created successfully!");
    
}

app.get('/api/transactions' , async (req, res) => {
    try{
        const result = await db.execute(`
            SELECT * FROM transactions
            ORDER BY date DESC, id DESC
        `);
        res.json(result.rows)
    }catch(error){
        res.status(500).json({
            message :  error.message
        }
    )}
})


app.post('/api/transactions' , async (req , res) => {
    try{
        const {description, amount, date, category, type} = req.body;

        if(!description.trim() || !Number.isFinite(amount) || amount <=0 || !date || !category || !["income" , "expense"].includes(type) ){
            return res.status(400).json({
                message: "Invalid transaction details"
            });
        }
            const result = await db.execute({
                 sql: `
                INSERT INTO transactions
                (description, amount, date, category, type)
                VALUES (?, ?, ?, ?, ?)
            `,
            args: [
                description.trim(),
                amount,
                date,
                category,
                type
            ]
        });
        res.status(201).json({
            message: "Transaction added successfully",
            id: Number(result.lastInsertRowid)
        });
        }
    catch(err)
    {
        res.status(500).json({
            message: err.message
        });
    }
})

app.delete("/api/transactions/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        const result = await db.execute({
            sql: "DELETE FROM transactions WHERE id = ?",
            args: [id]
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.json({
            message: "Transaction deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


app.get("/api/budgets", async (req, res) => {
    try {
        const result = await db.execute(`
            SELECT * FROM budgets
        `);

        res.json(result.rows);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

app.put("/api/budgets", async (req, res) => {
    try {
        const { month, budgets } = req.body;

        if (
            !/^\d{4}-(0[1-9]|1[0-2])$/.test(month || "") ||
            !Array.isArray(budgets)
        ) {
            return res.status(400).json({
                message: "Invalid budget details"
            });
        }

        const allowedCategories = [
            "Housing",
            "Food",
            "Transport",
            "Health",
            "Entertainment",
            "Shopping",
            "Utilities",
            "Other"
        ];

        for (const budget of budgets) {
            if (
                !allowedCategories.includes(budget.category) ||
                !Number.isFinite(budget.amount) ||
                budget.amount < 0
            ) {
                return res.status(400).json({
                    message: "Invalid category or budget amount"
                });
            }
        }

        const statements = budgets.map(budget => ({
            sql: `
                INSERT INTO budgets (month, category, amount)
                VALUES (?, ?, ?)
                ON CONFLICT(month, category)
                DO UPDATE SET amount = excluded.amount
            `,
            args: [
                month,
                budget.category,
                budget.amount
            ]
        }));

        if (statements.length > 0) {
            await db.batch(statements, "write");
        }

        res.json({
            message: "Budgets saved successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


async function startServer() {
    try {
        await createTables();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Database initialization failed:", error);
        process.exit(1);
    }
}
startServer();


