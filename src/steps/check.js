const rupees = (n) => (n < 0 ? "-₹" : "₹") + Math.abs(n).toLocaleString("en-IN");

export async function checkTotals(bot, data) {
  await bot.goTo("/app");
  const screen = await bot.page.locator("main").innerText();
  await bot.screenshot("dashboard");

  const found = screen.match(/Balance today (-?)₹([\d,]+)/);
  if (!found) throw new Error("Could not find today's balance on the dashboard");
  const shown = Number(found[2].replaceAll(",", "")) * (found[1] ? -1 : 1);

  console.log(`  Bot expected: ${rupees(data.expectedCashToday)}`);
  console.log(`  The app shows: ${rupees(shown)}`);
  console.log(`  Forecast: ${screen.match(/Balance today .*/)[0]}`);
  if (shown !== data.expectedCashToday) throw new Error("The totals do not match");
}