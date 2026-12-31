// The daily visit: goes back to every bot account and adds what is new.
import { allAccounts, saveAccount } from "./accounts.js";
import { newActivity } from "./activity.js";
import { openBrowser } from "./browser.js";
import { VISIT_FOR_DAYS } from "./config.js";
import { iso, addDays, makeData } from "./data.js";
import { doHabits } from "./habits.js";
import { logIn } from "./steps/login.js";
import { addInvoices } from "./steps/invoices.js";
import { appendTransactions, markPaid } from "./steps/visit.js";
import { checkTotals } from "./steps/check.js";

const today = new Date();
console.log(`Visit on ${today.toLocaleString("en-IN")}`);

const accounts = allAccounts().filter((a) => a.signedUp);
if (!accounts.length) console.log("No accounts yet. Run npm.cmd start first.");

for (const account of accounts) {
  const { plan } = account;
  console.log(`\n> ${plan.businessName}`);
  if (iso(today) > iso(addDays(new Date(account.createdAt), VISIT_FOR_DAYS))) {
    console.log(`  Its ${VISIT_FOR_DAYS} days are over, so skipped`);
    continue;
  }

  const news = newActivity(account, today);
  const bot = await openBrowser();
  try {
    await logIn(bot, account);

    for (const invoice of news.paid) {
      await markPaid(bot, invoice);
      invoice.paid_on = iso(today);
      saveAccount(account);
      console.log(`  ${invoice.counterparty} paid invoice ${invoice.invoice_ref}`);
    }
    if (news.invoices.length) {
      await addInvoices(bot, makeData({ ...plan, invoices: news.invoices }));
      plan.invoices.push(...news.invoices);
      saveAccount(account);
    }
    if (news.transactions.length) {
      await appendTransactions(bot, makeData({ ...plan, transactions: news.transactions }));
      plan.transactions.push(...news.transactions);
    }
    if (news.days) account.lastVisit = iso(today);
    saveAccount(account);

    console.log(`  Added ${news.transactions.length} transactions and ${news.invoices.length} invoices`);
    await doHabits(bot, account, news, today);
    await checkTotals(bot, makeData(plan));
  } catch (error) {
    await bot.screenshot("error").catch(() => {});
    console.error(`  Stopped: ${error.message}\n  Look at output/error.png to see the screen.`);
    process.exitCode = 1;
  } finally {
    await bot.close();
  }
}