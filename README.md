# my-AI-bot

A bot that signs up to my cash-flow app, logs in, invents a small business and enters its data.
All the data is fictional. It runs only on my own app.

## How to run

    npm install
    npx playwright install chromium
    npm start

| Command | What it does |
|---|---|
| `npm start` | Uses the newest bot account, or makes the first one |
| `npm run new` | Makes a new business and a new account |
| `npm run plan` | Shows an invented business without opening the app |
| `npm run visit` | Goes back to every bot account and adds what is new |

## AI

Put a free Gemini API key in a file called `.env`:

    GEMINI_API_KEY=your-key-here

Without a key, the bot uses ready-made stories.

## How it is built

| File | Job |
|---|---|
| `src/index.js` | Runs every step in order |
| `src/brain.js` | Asks the AI to invent a business |
| `src/stories.js` | Ready-made businesses |
| `src/data.js` | Checks the numbers and prepares the CSV |
| `src/accounts.js` | Remembers the bot's accounts |
| `src/activity.js` | Works out what is new since the last visit |
| `src/visit.js` | Runs the daily visit |
| `src/habits.js` | Decides which small office jobs to do on a visit |
| `src/browser.js` | Opens and controls the browser |
| `src/steps/` | One file for each thing the bot does in the app |