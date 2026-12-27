# Expense Tracker

A lightweight expense tracking web app for monitoring spending, income, and monthly budget progress.

## Features

- Dashboard overview for net balance, spending, and income
- Add new transactions with description, amount, date, category, and type
- Track expenses and income separately
- View transactions in a list with delete support
- Budget and category progress cards for monthly insights
- SQLite integration for storing transactions and monthly budgets

## Tech Stack

- HTML
- CSS
- JavaScript
- Express
- better-sqlite3

## Project Structure

- `index.html` — app layout and dashboard UI
- `style.css` — styling and dashboard visuals
- `cart.js` — transaction rendering and summary logic
- `backend/server.js` — Express API and SQLite database
- `backend/expense.db` — SQLite data file
- `docs/commands.txt` — project notes or command references

## Run the App

Start the API:

```bash
cd backend
npm install
npm start
```

In another terminal, serve the frontend from the project root:

```bash
python3 -m http.server 8000
```

Open the frontend at:

```text
http://localhost:8000
```

The API listens on `http://localhost:3000` and stores data in `backend/expense.db` when started from the `backend` directory.

## Notes

This app is designed as a simple personal finance dashboard and can be extended with filters, charts, analytics, authentication, and recurring transactions.
