// Decides which small office jobs to do on a visit. They are spread over many
// days, because a real owner does not use every button on the first day.
import { saveAccount } from "./accounts.js";
import { iso } from "./data.js";
import { setForecast, addRecurring, addThenCorrect, addTwiceThenVoid, openReceipt, downloadSheet } from "./steps/office.js";

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const month = (t) => t.date.slice(0, 7);
const TYPED_COSTS = ["Mobile recharge for shop phone", "Tube light and wiring", "Drinking water cans", "Courier charges", "Key and lock repair"];

// Bills with the same supplier and the same amount in 3 or more months, such as rent.
export function fixedBills(plan) {
  const bills = new Map();
  for (const t of plan.transactions) {
    const same = plan.transactions.filter((o) => o.direction === "out" && !o.extra && o.counterparty === t.counterparty && o.amount === t.amount);
    if (t.direction === "out" && new Set(same.map(month)).size >= 3) bills.set(t.counterparty, t);
  }
  return [...bills.values()];
}

export async function doHabits(bot, account, news, today = new Date()) {
  if (!news.days) return; // Already visited today.
  const { plan } = account;
  const habits = (account.habits ??= { recurring: [] });
  const chance = (perDay) => Math.random() < 1 - (1 - perDay) ** news.days;
  const done = (text) => {
    saveAccount(account);
    console.log(`  ${text}`);
  };

  if (!habits.forecast) {
    const forecast = { days: pick([60, 90, 120]), delay: pick([5, 7, 10]), email: account.email };
    await setForecast(bot, forecast);
    habits.forecast = forecast;
    done(`Settings: forecast ${forecast.days} days, customers pay about ${forecast.delay} days late`);
  }

  // One recurring bill on each visit, until all of them are in.
  const bill = fixedBills(plan).find((b) => !habits.recurring.includes(b.counterparty));
  if (bill) {
    await addRecurring(bot, bill);
    habits.recurring.push(bill.counterparty);
    done(`Sheet: added a recurring bill, ${bill.counterparty}`);
  }

  // About once a week: type a small cost by hand, make a mistake and fix it.
  if (chance(0.15)) {
    const cost = { date: iso(today), description: pick(TYPED_COSTS), amount: 120 + Math.floor(Math.random() * 700), direction: "out", counterparty: "Petty cash", category: "Shop expenses", extra: true };
    const wrongAmount = Math.random() < 0.5;
    await (wrongAmount ? addThenCorrect : addTwiceThenVoid)(bot, cost);
    plan.transactions.push(cost);
    done(`Sheet: ${wrongAmount ? "corrected a wrong amount" : "voided an entry typed twice"}, ${cost.description}`);
  }

  if (news.paid.length) {
    await openReceipt(bot, news.paid[0]);
    done(`Receipts: opened the receipt for ${news.paid[0].invoice_ref}`);
  }

  // About every two weeks: keep a copy in Excel.
  if (chance(0.07)) {
    await downloadSheet(bot);
    done("Sheet: downloaded a copy for Excel");
  }
}