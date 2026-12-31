// The manager: runs every step in order.
import { inventBusiness } from "./brain.js";
import { makeData } from "./data.js";
import { makeAccount, newestAccount } from "./accounts.js";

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

if (planOnly) console.log(`\n${data.transactionsCsv}\n\n${data.invoicesCsv}`);