// Works out what happened in the business since the bot's last visit.
import { iso, addDays } from "./data.js";

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const vary = (amount, by) => Math.max(10, Math.round(amount * (1 - by + Math.random() * 2 * by)));
const month = (date) => date.slice(0, 7);
const SMALL_COSTS = ["Tea and snacks for staff", "Auto fare for delivery", "Printing and stationery", "Shop cleaning items", "Minor repair work"];

export function newActivity(account, today = new Date()) {
  const { plan } = account;
  const now = iso(today);
  const last = account.lastVisit ?? iso(new Date(account.createdAt));
  const days = Math.round((new Date(`${now}T12:00:00`) - new Date(`${last}T12:00:00`)) / 86400000);
  if (days <= 0) return { days: 0, transactions: [], paid: [], invoices: [] };

  // 1. Regular business: customers and suppliers seen in 3 or more months come back.
  const all = [...plan.transactions];
  const usual = (t) => !t.extra && new Set(all.filter((o) => !o.extra && o.counterparty === t.counterparty).map((o) => month(o.date))).size >= 3;
  const fixedCost = (t) => all.some((o) => o.counterparty === t.counterparty && o.amount === t.amount && month(o.date) !== month(t.date));
  const transactions = [];
  const add = (t) => {
    transactions.push(t);
    all.push(t);
  };

  const start = new Date(`${last}T12:00:00`);
  for (let m = new Date(start.getFullYear(), start.getMonth(), 1); m <= today; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    const thisMonth = month(iso(m));
    const lastMonth = month(iso(addDays(m, -1)));
    const lastDay = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    for (const t of all.filter((o) => month(o.date) === lastMonth && usual(o))) {
      const date = `${thisMonth}-${String(Math.min(Number(t.date.slice(8)), lastDay)).padStart(2, "0")}`;
      const near = (o) => Math.abs(new Date(o.date) - new Date(date)) <= 3 * 86400000; // Within 3 days.
      const done = all.some((o) => o.description === t.description && o.counterparty === t.counterparty && near(o));
      if (date > last && date <= now && !done) add({ ...t, date, amount: fixedCost(t) ? t.amount : vary(t.amount, 0.08) });
    }
  }

  // 2. Small costs on some days. "extra" means: do not repeat this next month.
  for (let d = 1; d <= days; d++) {
    if (Math.random() < 0.35) {
      add({ date: iso(addDays(start, d)), description: pick(SMALL_COSTS), amount: vary(550, 0.7), direction: "out", counterparty: "Petty cash", category: "Shop expenses", extra: true });
    }
  }

  // 3. Customers pay some of the invoices that are due. Some still pay late.
  const chance = (perDay) => Math.random() < 1 - (1 - perDay) ** days;
  const paid = plan.invoices.filter((i) => !i.paid_on && i.due_date <= now && chance(0.08));
  for (const i of paid) {
    add({ date: now, description: `Payment for invoice ${i.invoice_ref}`, amount: i.amount, direction: "in", counterparty: i.counterparty, category: "Sales", extra: true });
  }

  // 4. Sometimes a customer gets a new invoice.
  const invoices = [];
  if (plan.invoices.filter((i) => !i.paid_on).length < 8 && chance(0.12)) {
    const old = pick(plan.invoices);
    const [, prefix, number] = plan.invoices.at(-1).invoice_ref.match(/^(.*?)(\d*)$/);
    invoices.push({
      invoice_ref: prefix + String(Number(number) + 1).padStart(number.length, "0"),
      counterparty: old.counterparty,
      amount: vary(old.amount, 0.2),
      due_date: iso(addDays(today, 15 + Math.floor(Math.random() * 25))),
      paid_on: "",
    });
  }

  transactions.sort((a, b) => a.date.localeCompare(b.date));
  return { days, transactions, paid, invoices };
}