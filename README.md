# Expense Tracker

A lightweight expense tracking web app for monitoring spending, income, and monthly budget progress.

## Features

- Dashboard overview for net balance, spending, and income
- Add new transactions with description, amount, date, category, and type
- Track expenses and income separately
- View transactions in a list with delete support
- Budget and category progress cards for monthly insights
- Firebase Firestore integration for storing transaction data

## Tech Stack

- HTML
- CSS
- JavaScript
- Firebase Firestore

## Project Structure

- `index.html` — app layout and dashboard UI
- `style.css` — styling and dashboard visuals
- `cart.js` — transaction rendering and summary logic
- `firebase.js` — Firebase initialization and database connection
- `docs/commands.txt` — project notes or command references

## Run the App

Because this app uses JavaScript modules to load Firebase, serve it over HTTP rather than opening `index.html` directly.

If you want a local server, you can also use a simple static server, for example:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Firebase Setup

This project uses Firebase Firestore. Before using the app, make sure the Firebase configuration in `firebase.js` matches your own Firebase project:

1. Create a Firebase project in the Firebase Console.
2. Enable Firestore Database.
3. Replace the config values in `firebase.js` with your Firebase project credentials.
4. Configure Firestore rules for the operations this app uses. The app does not currently have authentication, so rules that require a signed-in user will reject its reads and writes. Add authentication and user-scoped rules before using personal data; do not enable unrestricted public access.

## Notes

This app is designed as a simple personal finance dashboard and can be extended with filters, charts, analytics, authentication, and recurring transactions.
