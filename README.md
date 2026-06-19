# Settlement Treasure Calculator

A small MERN learning project that generates fantasy settlement treasure, stores saved settlements in MongoDB, and visualizes the results with React charts.

## What It Practices

- React forms and dashboard UI
- Node.js and Express REST APIs
- MongoDB persistence with Mongoose
- Data visualization with Recharts
- Optional LLM flavor text integration later

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://127.0.0.1:5173`.

The API runs at `http://127.0.0.1:5050`.

If MongoDB is not running, the API still generates treasure but skips database persistence.

## Saving Settlements

Generate a treasure report first, then click **Save Settlement** on the dashboard.

- If MongoDB is connected, the settlement is saved through the Express API.
- If MongoDB is not connected, the app saves the settlement in browser local storage so the UI is still usable while learning.
