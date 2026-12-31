# my-AI-bot

An AI bot that runs a simulated small business inside my cash-flow app. It invents the business, signs up, enters all the data, checks its own work and comes back every day.

> **All businesses, people and numbers are simulated.** The bot runs only on my own app. Its accounts are for testing and demos, and are not real users.

## Why I built it

A cash-flow app is hard to test or show when it is empty. Typing months of believable sales, bills and late payments by hand takes hours. This bot does it in a few minutes, then keeps the account active like a working business.

## What it does

- **Invents a business** with an owner, a story and everyday money problems, using Google's Gemini AI.
- **Checks the AI's work** before using it. Wrong dates, impossible balances, too many round amounts and some well-known company names are sent back to the AI.
- **Signs up and logs in** through a real browser.
- **Fills in the app:** settings, about four months of transactions, and paid and unpaid invoices.
- **Checks the result** by comparing its own total with the balance the app shows.
- **Comes back every day** for 30 days with new sales, bills, payments and invoices.
- **Works like a person.** Now and then it types a wrong amount and corrects it, voids a double entry or opens a receipt.

## How it works

```mermaid
flowchart LR
    A[Gemini AI invents a business] --> B{Do the checks pass?}
    B -- No --> A
    B -- Yes --> C[Sign up and log in]
    C --> D[Fill in the data]
    D --> E[Compare the totals]
    E --> F[Visit every day]
    F --> E
```

If the AI is busy or there is no key, the bot uses one of three ready-made businesses instead.

## Tech stack

| Part | Tool | Why I chose it |
|---|---|---|
| Language | JavaScript (ES modules) | One language for the whole project |
| Runtime | Node.js 24 | Runs JavaScript outside the browser and reads the `.env` file by itself |
| Browser control | Playwright with Chromium | Clicks, types and waits for pages as a person would |
| AI | Google Gemini API (free plan) | Invents each business at no cost |
| Data checks | Zod | Makes sure the AI's answer has the right shape |
| Storage | JSON file | Remembers the accounts without needing a database |
| Daily schedule | Windows Task Scheduler | Starts the visit every day without extra software |
| Version control | Git and GitHub | Keeps `main` stable, with a branch for each phase |

## Set it up

You need Node.js 24 and Git. These commands are for Windows PowerShell.

1. Download the project and open its folder.
2. Install the tools:

   ```powershell
   npm.cmd install
   npx.cmd playwright install chromium
   ```

3. Get a free key from [Google AI Studio](https://aistudio.google.com/apikey). Make a file called `.env` in the main folder and add:

   ```text
   GEMINI_API_KEY=your-key-here
   ```

## Use it

| Command | What it does |
|---|---|
| `npm.cmd run plan` | Shows an invented business without opening the app |
| `npm.cmd run new` | Makes a new business and a new account |
| `npm.cmd start` | Fills in the newest account again, or makes the first one |
| `npm.cmd run visit` | Goes back to every account and adds what is new |

A good run ends like this:

```text
> Checking the totals
  Bot expected: ₹2,30,910
  The app shows: ₹2,30,910

Done. Every step worked.
```

## Project files

| File | Job |
|---|---|
| `src/index.js` | Runs every step in order |
| `src/brain.js` | Asks the AI for a business and checks its quality |
| `src/stories.js` | Ready-made businesses |
| `src/data.js` | Checks the numbers and prepares them for the app |
| `src/accounts.js` | Remembers the bot's accounts |
| `src/browser.js` | Opens and controls the browser |
| `src/activity.js` | Works out what is new since the last visit |
| `src/habits.js` | Decides which small office jobs to do on a visit |
| `src/visit.js` | Runs the daily visit |
| `src/config.js` | The app's address and other settings |
| `src/steps/` | One file for each job the bot does in the app |

## Safety

- The API key and the account passwords stay on my computer. Git ignores both files.
- The AI never sees a password. It only invents the business.
- The email addresses cannot belong to anyone, because they use a character that Gmail does not allow.
- Phone and GST numbers are left blank, so no real person's details are used.

## Limits

- The free AI is sometimes busy. The bot waits and tries again before using a ready-made business.
- An invented name could still match a real business by chance.
- If the app's pages change, the bot's steps may need an update.
- The daily visit runs only when the computer is on and signed in.