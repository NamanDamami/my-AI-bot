export async function addTransactions(bot, data) {
  await bot.goTo("/app/import");
  // "Replace all" stops a second run from adding everything twice.
  await bot.page.getByLabel("Replace all").check();
  await bot.page.locator("textarea").fill(data.transactionsCsv);
  const reply = await bot.submit(bot.page.getByRole("button", { name: "Replace and import" }), "/api/import");
  console.log(`  The app replied: ${reply.slice(0, 200)}`);
}