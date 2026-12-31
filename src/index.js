// The manager: runs every step in order.
import { inventBusiness } from "./brain.js";
import { makeData } from "./data.js";
import { makeAccount, newestAccount } from "./accounts.js";
import { openBrowser } from "./browser.js";
import { signUp } from "./steps/signup.js";
import { logIn } from "./steps/login.js";
import { fillSettings } from "./steps/settings.js";
import { addTransactions } from "./steps/transactions.js";
import { addInvoices } from "./steps/invoices.js";
import { checkTotals } from "./steps/check.js";

const planOnly = process.argv.includes("--plan");
const makeNew = process.argv.includes("--new");
const say = (text) => console.log(`\n> ${text}`);

// Use the newest bot account, or invent a new business.
let account = newestAccount();
if (!account || makeNew || planOnly) {
  say("Inventing a business");
  const { plan, madeBy } = await inventBusiness();
  account = makeAccount(plan, madeBy);
}
const { plan } = account;
const data = makeData(plan);
console.log(`  ${plan.businessName}, made by: ${account.madeBy}`);
console.log(`  ${plan.story}`);
for (const problem of plan.problems) console.log(`  Problem: ${problem}`);
console.log(`  ${data.transactions.length} transactions, ${data.invoices.length} invoices`);

if (planOnly) {
  console.log(`\n${data.transactionsCsv}\n\n${data.invoicesCsv}`);
  process.exit(0);
}

const bot = await openBrowser();
try {
  say("Signing up");
  await signUp(bot, account);

  say("Logging in");
  await logIn(bot, account);

  say("Filling in the settings");
  await fillSettings(bot, plan);

  say("Adding transactions");
  await addTransactions(bot, data);

  say("Adding invoices");
  await addInvoices(bot, data);

  say("Checking the totals");
  await checkTotals(bot, data);

  console.log("\nDone. Every step worked.");
} catch (error) {
  await bot.screenshot("error").catch(() => {});
  console.error(`\nStopped: ${error.message}\nLook at output/error.png to see the screen.`);
  process.exitCode = 1;
} finally {
  await bot.close();
}