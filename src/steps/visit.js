// Small jobs the bot does when it comes back to an account.
export async function markPaid(bot, invoice) {
  await bot.goTo("/app/receivables");
  const row = bot.page
    .getByRole("row")
    .filter({ has: bot.page.getByRole("cell", { name: invoice.invoice_ref, exact: true }) })
    .filter({ has: bot.page.getByRole("button", { name: "Mark paid" }) });
  await bot.submit(row.getByRole("button", { name: "Mark paid" }), "/api/receivables");
}

export async function appendTransactions(bot, data) {
  await bot.goTo("/app/import");
  await bot.page.getByLabel("Append").check(); // Adds new rows and keeps the old ones.
  await bot.page.locator("textarea").fill(data.transactionsCsv);
  const reply = await bot.submit(bot.page.getByRole("button", { name: "Import", exact: true }), "/api/import");
  console.log(`  The app replied: ${reply.slice(0, 200)}`);
}