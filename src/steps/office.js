// Small office jobs an owner does now and then: Settings, Sheet and Receipts.
const indianDate = (date) => date.split("-").reverse().join("/"); // 2026-12-31 becomes 31/12/2026.

export async function setForecast(bot, { days, delay, email }) {
  await bot.goTo("/app/settings");
  await bot.page.fill("[name=horizonDays]", String(days));
  await bot.page.fill("[name=expectedPaymentDelayDays]", String(delay));
  await bot.submit(bot.page.getByRole("button", { name: "Save settings" }), "/api/settings");
  await bot.page.fill("[name=email]", email);
  await bot.submit(bot.page.getByRole("button", { name: "Save business details" }), "/api/settings");
}

export async function addRecurring(bot, bill) {
  await bot.goTo("/app/sheet");
  await bot.page.getByRole("button", { name: "Recurring items", exact: true }).click();
  await bot.page.getByRole("button", { name: "+ Add a recurring item" }).click();
  const form = bot.page.locator("main form");
  await form.locator("select").selectOption("out");
  // Use the supplier's name. With any other name, the app counts the bill twice.
  await form.getByLabel("Name").fill(bill.counterparty);
  await form.getByLabel("Amount (₹)").fill(String(bill.amount));
  await form.getByLabel("Day each month").fill(String(Number(bill.date.slice(8))));
  await bot.submit(form.getByRole("button", { name: "Add", exact: true }), "/api/sheet");
}

async function typeRow(bot, t, amount) {
  const form = bot.page.locator("main form");
  if (!(await form.count())) await bot.page.getByRole("button", { name: "+ Add a transaction" }).click();
  await form.getByLabel("Date", { exact: true }).fill(indianDate(t.date));
  await form.getByLabel("Description").fill(t.description);
  await form.locator("select").selectOption(t.direction);
  await form.getByLabel("Amount (₹)").fill(String(amount));
  await form.getByLabel("Category").fill(t.category);
  await form.getByLabel("Paid to / from").fill(t.counterparty);
  await bot.submit(form.getByRole("button", { name: "Add", exact: true }), "/api/sheet");
}

const rowsOf = (bot, t) =>
  bot.page
    .getByRole("row")
    .filter({ hasText: t.description })
    .filter({ hasText: indianDate(t.date) })
    .filter({ has: bot.page.getByRole("button", { name: "Void", exact: true }) });

// Types an extra zero by mistake, then corrects the amount.
export async function addThenCorrect(bot, t) {
  await bot.goTo("/app/sheet");
  await typeRow(bot, t, t.amount * 10);
  await bot.page.getByLabel("Search transactions").fill(t.description);
  await rowsOf(bot, t).getByText(`₹${(t.amount * 10).toLocaleString("en-IN")}`, { exact: true }).first().dblclick();
  await bot.page.getByRole("row").getByLabel("Amount (₹)").fill(String(t.amount));
  await bot.submit({ click: () => bot.page.keyboard.press("Enter") }, "/api/sheet");
}

// Types the same entry twice by mistake, then voids one of them.
export async function addTwiceThenVoid(bot, t) {
  await bot.goTo("/app/sheet");
  await typeRow(bot, t, t.amount);
  await typeRow(bot, t, t.amount);
  await bot.page.getByLabel("Search transactions").fill(t.description);
  await rowsOf(bot, t).last().getByRole("button", { name: "Void", exact: true }).click();
  await bot.page.getByRole("button", { name: "Entered twice" }).click();
  await bot.submit(bot.page.getByRole("button", { name: "Void row" }), "/api/sheet");
}

export async function openReceipt(bot, invoice) {
  await bot.goTo("/app/receipts");
  const row = bot.page.getByRole("row").filter({ has: bot.page.getByRole("cell", { name: invoice.invoice_ref, exact: true }) });
  const [receipt] = await Promise.all([bot.page.waitForEvent("popup"), row.getByRole("link", { name: "Receipt" }).click()]);
  await receipt.waitForLoadState("networkidle");
  await receipt.screenshot({ path: "output/receipt.png", fullPage: true });
  await receipt.close();
}

export async function downloadSheet(bot) {
  await bot.goTo("/app/sheet");
  const [file] = await Promise.all([bot.page.waitForEvent("download"), bot.page.getByText("Download for Excel").click()]);
  await file.saveAs(`output/${file.suggestedFilename()}`);
}