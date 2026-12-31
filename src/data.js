// Dates, the CSV text the app accepts, and the checks on every plan.
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
const csv = (header, rows) => [header, ...rows.map((r) => header.map((h) => r[h]))].map((r) => r.map(cell).join(",")).join("\n");
const signed = (t) => (t.direction === "in" ? t.amount : -t.amount);

// Never trust the brain blindly: check its work before typing it anywhere.
// Returns a list of mistakes. An empty list means the plan is good.
export function check(plan, today = new Date()) {
  const wrong = [];
  const realDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(new Date(`${s}T00:00:00`)) === s;
  const okAmount = (n) => Number.isInteger(n) && n > 0 && n < 1e8;
  const earliest = iso(new Date(today.getFullYear(), today.getMonth() - 4, 1));

  if (![plan.businessName, plan.ownerName, plan.address].every((s) => s.trim())) wrong.push("a name or the address is empty");
  if (!okAmount(plan.openingBalance) || !okAmount(plan.safetyThreshold)) wrong.push("the opening balance or safety limit is not a positive whole number");
  // The app's settings form accepts only whole thousands in these two boxes.
  if (plan.openingBalance % 1000 || plan.safetyThreshold % 1000) wrong.push("the opening balance and safety limit must be whole thousands, such as 386000");
  if (plan.transactions.length < 20) wrong.push("fewer than 20 transactions");
  if (!plan.invoices.some((i) => !i.paid_on)) wrong.push("no unpaid invoices");

  for (const t of plan.transactions) {
    if (!realDate(t.date) || t.date < earliest || t.date > iso(today)) wrong.push(`"${t.description}" has a wrong date: ${t.date}`);
    if (!okAmount(t.amount)) wrong.push(`"${t.description}" has a wrong amount: ${t.amount}`);
  }
  for (const i of plan.invoices) {
    if (!realDate(i.due_date) || i.due_date < iso(addDays(today, -180)) || i.due_date > iso(addDays(today, 180))) wrong.push(`invoice ${i.invoice_ref} has a wrong due date: ${i.due_date}`);
    if (!okAmount(i.amount)) wrong.push(`invoice ${i.invoice_ref} has a wrong amount: ${i.amount}`);
    if (i.paid_on) {
      const payment = plan.transactions.some((t) => t.direction === "in" && t.date === i.paid_on && t.amount === i.amount);
      if (!realDate(i.paid_on) || i.paid_on > iso(today)) wrong.push(`invoice ${i.invoice_ref} has a wrong paid date: ${i.paid_on}`);
      else if (!payment) wrong.push(`invoice ${i.invoice_ref} is paid, but its payment is not in the transactions`);
    }
  }
  if (new Set(plan.invoices.map((i) => i.invoice_ref)).size !== plan.invoices.length) wrong.push("two invoices have the same number");

  // The bank balance must never go below zero.
  const perDay = {};
  for (const t of plan.transactions) perDay[t.date] = (perDay[t.date] ?? 0) + signed(t);
  let balance = plan.openingBalance;
  for (const day of Object.keys(perDay).sort()) {
    balance += perDay[day];
    if (balance < 0) {
      wrong.push(`the bank balance falls to ${balance} on ${day}`);
      break;
    }
  }
  return wrong;
}

export function makeData(plan) {
  const transactions = [...plan.transactions].sort((a, b) => a.date.localeCompare(b.date));
  return {
    transactions,
    invoices: plan.invoices,
    transactionsCsv: csv(["date", "description", "amount", "direction", "counterparty", "category"], transactions),
    invoicesCsv: csv(["invoice_ref", "counterparty", "amount", "due_date"], plan.invoices),
    expectedCashToday: plan.openingBalance + transactions.reduce((sum, t) => sum + signed(t), 0),
  };
}